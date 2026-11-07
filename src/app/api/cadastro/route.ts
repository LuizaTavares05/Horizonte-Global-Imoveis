import { cadastroFieldNames } from '@/lib/enviar-cadastro';

const URL_PLANILHA = 'https://script.google.com/macros/s/AKfycbwDFMsqoTHCSrzD-kcQvIQIHk-_3IgkZwfiQMrXB0JUX14wuxN6ddBMR6rTmXB_NBZf/exec';

export const runtime = 'nodejs';

function fail(code: string, erro: string, status: number, upstreamStatus?: number) {
  return Response.json({ ok: false, code, erro, ...(upstreamStatus !== undefined ? { upstreamStatus } : {}) }, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  if (origin) {
    try {
      if (new URL(origin).host !== new URL(request.url).host) return fail('ORIGIN_REJECTED', 'Envie o cadastro pelo formulário deste site.', 403);
    } catch {
      return fail('ORIGIN_REJECTED', 'Origem do cadastro inválida.', 403);
    }
  }

  let input: unknown;
  try {
    const text = await request.text();
    if (text.length > 64000) return fail('PAYLOAD_TOO_LARGE', 'O cadastro ultrapassa o tamanho permitido.', 413);
    input = JSON.parse(text);
  } catch {
    return fail('INVALID_REQUEST', 'Não foi possível ler os dados. Revise o formulário.', 400);
  }
  if (!input || typeof input !== 'object' || Array.isArray(input)) return fail('INVALID_REQUEST', 'Formato de cadastro inválido.', 400);
  const source = input as Record<string, unknown>;
  if (cadastroFieldNames.some(field => typeof source[field] !== 'string')) return fail('INVALID_FIELDS', 'Revise os campos do cadastro.', 400);
  const dados = Object.fromEntries(cadastroFieldNames.map(field => [field, (source[field] as string).trim()]));
  if (dados.website) return fail('INVALID_REQUEST', 'Não foi possível aceitar o cadastro.', 400);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35000);
  try {
    // Preserve the provided Apps Script contract: JSON as a plain text body.
    // One POST only; follow Google's ContentService response redirect without
    // retrying the registration. Never log the payload or Google response body.
    const response = await fetch(URL_PLANILHA, {
      method: 'POST', body: JSON.stringify(dados), redirect: 'follow',
      signal: controller.signal, cache: 'no-store',
    });
    if (response.status === 401 || response.status === 403 || new URL(response.url).hostname === 'accounts.google.com') {
      return fail('GOOGLE_ACCESS_DENIED', 'O serviço de cadastro está exigindo autorização. Consulte a equipe para regularizar o envio.', 502, response.status);
    }
    if (!response.ok) {
      return fail('GOOGLE_HTTP_ERROR', 'O serviço de cadastro retornou um erro. Não foi possível confirmar a gravação; consulte a equipe antes de reenviar.', 502, response.status);
    }
    let result: unknown;
    try {
      result = await response.json();
    } catch {
      return fail('GOOGLE_INVALID_JSON', 'O serviço retornou uma resposta que não permite confirmar o cadastro. Consulte a equipe antes de reenviar.', 502);
    }
    if (!result || typeof result !== 'object' || !('ok' in result) || typeof result.ok !== 'boolean') {
      return fail('GOOGLE_INVALID_RESPONSE', 'O serviço não retornou a confirmação esperada. Consulte a equipe antes de reenviar.', 502);
    }
    return Response.json({
      ok: result.ok,
      ...('id' in result && typeof result.id === 'string' ? { id: result.id } : {}),
      ...(!result.ok ? { code: 'GOOGLE_REJECTED', erro: 'erro' in result && typeof result.erro === 'string' ? result.erro : 'Confira os campos obrigatórios e tente novamente.' } : {}),
      ...('campos' in result && Array.isArray(result.campos) ? { campos: result.campos.filter((field): field is string => typeof field === 'string') } : {}),
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return fail(controller.signal.aborted ? 'GOOGLE_TIMEOUT' : 'GOOGLE_NETWORK_ERROR', 'Não foi possível confirmar o cadastro com o serviço. Seus dados foram mantidos; consulte a equipe antes de reenviar para evitar duplicação.', 504);
  } finally {
    clearTimeout(timeout);
  }
}
