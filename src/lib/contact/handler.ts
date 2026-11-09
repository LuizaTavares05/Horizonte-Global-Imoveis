import { createHash, randomUUID } from 'node:crypto';
import { validateContact } from './validation';
import { contactEmail } from './template';
import type { Contact } from './validation';

const maxBytes = 16 * 1024;
const windowMs = 10 * 60 * 1000;
type Mail = ReturnType<typeof contactEmail>;
type Options = {
  origin?: string;
  now?: () => number;
  deliver: (mail: Mail, contact: Contact, requestKey: string) => Promise<{ id: string }>;
  log?: (entry: Record<string, string>) => void;
};

// Limits and deduplication apply per process. No IP headers are trusted.
export function createContactHandler(options: Options) {
  const now = options.now ?? Date.now;
  const log = options.log ?? (entry => console.info(JSON.stringify(entry)));
  const deliver = options.deliver;
  const attempts: number[] = [];
  const requests = new Map<string, { digest: string; expires: number; result: Promise<{ id: string }> }>();

  return async function handle(request: Request): Promise<Response> {
    const requestId = randomUUID();
    const timestamp = now();
    const reply = (status: number, body: object, headers: Record<string, string> = {}) => Response.json({ ...body, requestId }, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers } });
    const record = (status: string, extra: Record<string, string> = {}) => log({ requestId, timestamp: new Date(timestamp).toISOString(), status, ...extra });
    if (request.method !== 'POST') return reply(405, { error: 'Método não permitido.' }, { Allow: 'POST' });
    const url = new URL(request.url);
    // Next can normalize request.url to localhost while the browser uses 127.0.0.1.
    // Validate the actual Host as loopback before comparing the browser Origin.
    let publicOrigin: URL;
    try { publicOrigin = new URL(`${url.protocol}//${request.headers.get('host') ?? url.host}`); }
    catch { return reply(403, { error: 'Origem não permitida.' }); }
    const loopback = ['localhost', '127.0.0.1', '[::1]'];
    const local = loopback.includes(url.hostname) && loopback.includes(publicOrigin.hostname);
    const deployed = Boolean(options.origin) && publicOrigin.origin === options.origin;
    if (!local && !deployed) {
      record('unavailable');
      return reply(403, { error: 'Origem não permitida.' });
    }
    if (request.headers.get('origin') !== publicOrigin.origin || request.headers.get('sec-fetch-site') === 'cross-site') return reply(403, { error: 'Origem não permitida.' });
    if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return reply(415, { error: 'Formato de solicitação inválido.' });
    while (attempts.length && attempts[0] <= timestamp - windowMs) attempts.shift();
    if (attempts.length >= 5) {
      record('rate_limited');
      return reply(429, { error: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.' }, { 'Retry-After': String(Math.max(1, Math.ceil((attempts[0] + windowMs - timestamp) / 1000))) });
    }
    attempts.push(timestamp);
    if (Number(request.headers.get('content-length')) > maxBytes) return reply(413, { error: 'A mensagem excede o tamanho permitido.' });
    const key = request.headers.get('idempotency-key') ?? '';
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key)) return reply(400, { error: 'Identificador da solicitação inválido.' });
    let input: unknown;
    const reader = request.body?.getReader();
    if (!reader) return reply(400, { error: 'Confira os dados do formulário.' });
    let exceeded = false;
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; void reader.cancel().catch(() => {}); }, 10000);
    try {
      const chunks: Uint8Array[] = [];
      let size = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxBytes) { exceeded = true; await reader.cancel(); break; }
        chunks.push(value);
      }
      if (timedOut) return reply(408, { error: 'A solicitação demorou demais. Tente novamente.' });
      if (exceeded) return reply(413, { error: 'A mensagem excede o tamanho permitido.' });
      input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch { return reply(400, { error: 'Confira os dados do formulário.' }); }
    finally { clearTimeout(timer); reader.releaseLock(); }
    const validation = validateContact(input);
    if (!validation.ok) {
      record('invalid');
      return reply(400, { error: 'Confira os campos indicados.', errors: validation.errors });
    }
    if (validation.spam) { record('spam_blocked'); return reply(400, { code: 'FORM_CHECK_FAILED', error: 'A verificação do formulário falhou. Atualize a página e tente novamente.' }); }
    for (const [id, entry] of requests) if (entry.expires <= timestamp) requests.delete(id);
    const digest = createHash('sha256').update(JSON.stringify(validation.data)).digest('hex');
    const previous = requests.get(key);
    if (previous && previous.digest !== digest) return reply(409, { error: 'Os dados desta solicitação foram alterados. Tente novamente.' });
    const reused = Boolean(previous);
    const result = previous?.result ?? Promise.resolve().then(() => deliver(contactEmail(validation.data, new Date(timestamp)), validation.data, key));
    if (!previous) requests.set(key, { digest, expires: timestamp + windowMs, result });
    try {
      const receipt = await result;
      record('accepted', { providerId: receipt.id, reused: String(reused) });
      return reply(202, { ok: true, message: 'Sua mensagem foi aceita pelo serviço de email. Obrigado pelo contato.' });
    } catch (error) {
      // Retry only when the adapter knows that SMTP did not accept the message.
      // Uncertain results are retained for this key to avoid immediate duplicates.
      if (error && typeof error === 'object' && 'safeToRetry' in error && error.safeToRetry === true) requests.delete(key);
      const category = error && typeof error === 'object' && 'category' in error ? String(error.category) : '';
      record('failed', { errorType: ['configuration', 'EAUTH', 'ECONNECTION', 'EDNS', 'EENVELOPE', 'EMESSAGE', 'ETIMEDOUT', 'ESOCKET'].includes(category) ? category : 'smtp_failed' });
      return reply(503, { error: 'Não foi possível confirmar o envio. Seus dados foram preservados. Aguarde e tente novamente ou fale pelo WhatsApp.' });
    }
  };
}
