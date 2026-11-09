import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { randomUUID } from 'node:crypto';
import { stripTypeScriptTypes } from 'node:module';

const directory = path.resolve('.qa/contact/compiled');
await mkdir(directory, { recursive: true });
for (const name of ['validation', 'template', 'handler', 'smtp']) {
  const source = await readFile(`src/lib/contact/${name}.ts`, 'utf8');
  const compiled = stripTypeScriptTypes(source).replace(/from '\.\/(validation|template)'/g, "from './$1.mjs'");
  await writeFile(path.join(directory, `${name}.mjs`), compiled);
}
const { createContactHandler } = await import(pathToFileURL(path.join(directory, 'handler.mjs')));
const { contactEmail } = await import(pathToFileURL(path.join(directory, 'template.mjs')));
const { validateContact } = await import(pathToFileURL(path.join(directory, 'validation.mjs')));
const { createSmtpDelivery, smtpConfig } = await import(pathToFileURL(path.join(directory, 'smtp.mjs')));
const valid = { name: 'Teste local', email: 'teste@example.com', phone: '(24) 99329-2162', interest: 'buy', message: 'Mensagem de teste', website: '' };
const logs = [];
const make = options => createContactHandler({ deliver: async () => ({ id: 'mock-smtp-id' }), log: entry => logs.push(entry), ...options });
function request(data = valid, key = randomUUID(), overrides = {}) {
  return new Request('http://localhost:3019/api/contact', { method: 'POST', headers: { origin: 'http://localhost:3019', 'content-type': 'application/json', 'idempotency-key': key, ...overrides }, body: JSON.stringify(data) });
}
let checks = 0;
async function check(label, work) { await work(); checks++; console.log(`OK ${label}`); }
await check('email, telefone e normalização', async () => {
  const data = validateContact({ ...valid, name: '  Teste local  ' });
  assert.ok(data.ok); assert.equal(data.data.name, 'Teste local');
  const response = await make()(request()); assert.equal(response.status, 202); assert.equal((await response.json()).ok, true);
});
await check('email e telefone obrigatórios', async () => {
  for (const change of [{ email: '' }, { phone: '' }, { email: '', phone: '' }]) {
    const result = validateContact({ ...valid, ...change });
    assert.ok(!result.ok);
    if (!result.ok) {
      if ('email' in change) assert.ok(result.errors.email);
      if ('phone' in change) assert.ok(result.errors.phone);
    }
    assert.equal((await make()(request({ ...valid, ...change }))).status, 400);
  }
});
await check('honeypot bloqueia antes de chamar SMTP e informa erro próprio', async () => {
  let sends = 0;
  const handler = make({ deliver: async () => { sends++; return { id: 'mock' }; } });
  const blocked = await handler(request({ ...valid, website: 'autofill' }));
  assert.equal(blocked.status, 400); assert.equal((await blocked.json()).code, 'FORM_CHECK_FAILED'); assert.equal(sends, 0);
});
for (const [label, change] of [
  ['nome ausente', { name: '' }], ['interesse ausente', { interest: '' }],
  ['interesse inválido', { interest: 'inventado' }], ['email inválido', { email: 'errado' }], ['telefone inválido', { phone: 'abc123' }],
  ['nome excessivo', { name: 'x'.repeat(121) }], ['mensagem excessiva', { message: 'x'.repeat(2001) }],
  ['estrutura inválida', { email: 123 }], ['injeção de cabeçalho', { email: 'teste@example.com\r\nBcc:spam@example.com' }], ['honeypot', { website: 'spam' }],
]) await check(label, async () => assert.equal((await make()(request({ ...valid, ...change }))).status, 400));
await check('idempotência concorrente e conflito', async () => {
  let calls = 0;
  const handler = make({ deliver: async () => { calls++; return { id: 'mock' }; } });
  const key = randomUUID();
  const responses = await Promise.all([handler(request(valid, key)), handler(request(valid, key))]);
  assert.deepEqual(responses.map(response => response.status), [202, 202]); assert.equal(calls, 1);
  assert.equal((await handler(request({ ...valid, name: 'Outro nome' }, key))).status, 409);
});
await check('falha e retry com a mesma chave', async () => {
  let calls = 0;
  const handler = make({ deliver: async () => { if (++calls === 1) throw Object.assign(new Error('segredo interno'), { safeToRetry: true }); return { id: 'mock' }; } });
  const key = randomUUID(); const failed = await handler(request(valid, key));
  assert.equal(failed.status, 503); assert.ok(!(await failed.text()).includes('segredo interno'));
  assert.equal((await handler(request(valid, key))).status, 202);
});
await check('rate limit e expiração', async () => {
  let time = Date.now(); const handler = make({ now: () => time });
  for (let count = 0; count < 5; count++) assert.equal((await handler(request())).status, 202);
  const limited = await handler(request()); assert.equal(limited.status, 429); assert.equal(limited.headers.get('retry-after'), '600');
  time += 600001; assert.equal((await handler(request())).status, 202);
});
await check('origem, método, tipo, JSON, tamanho e chave', async () => {
  assert.equal((await make()(request(valid, randomUUID(), { origin: 'https://outro.example' }))).status, 403);
  assert.equal((await make()(new Request('http://localhost:3019/api/contact'))).status, 405);
  assert.equal((await make()(request(valid, randomUUID(), { 'content-type': 'text/plain' }))).status, 415);
  assert.equal((await make()(request(valid, 'invalida'))).status, 400);
  const headers = { origin: 'http://localhost:3019', 'content-type': 'application/json', 'idempotency-key': randomUUID() };
  assert.equal((await make()(new Request('http://localhost:3019/api/contact', { method: 'POST', headers, body: '{' }))).status, 400);
  assert.equal((await make()(new Request('http://localhost:3019/api/contact', { method: 'POST', headers, body: 'x'.repeat(17000) }))).status, 413);
});
await check('SMTP bloqueado fora de localhost', async () => {
  assert.equal((await make()(new Request('https://site.example/api/contact', { method: 'POST' }))).status, 403);
});
await check('domínio publicado permitido; origens externas e Host forjado bloqueados', async () => {
  const origin = 'https://horizonte-global-imoveis.vercel.app';
  let calls = 0;
  const handler = make({ origin, deliver: async () => { calls++; return { id: 'mock-production' }; } });
  const headers = { origin, 'content-type': 'application/json', 'idempotency-key': randomUUID() };
  assert.equal((await handler(new Request(`${origin}/api/contact`, { method: 'POST', headers, body: JSON.stringify(valid) }))).status, 202);
  for (const extra of [{ origin: 'https://outro.example' }, { host: 'outro.example' }, { 'sec-fetch-site': 'cross-site' }]) {
    assert.equal((await handler(new Request(`${origin}/api/contact`, { method: 'POST', headers: { ...headers, ...extra }, body: JSON.stringify(valid) }))).status, 403);
  }
  assert.equal(calls, 1);
});
await check('resultado SMTP incerto não dispara reenvio imediato', async () => {
  let calls = 0;
  const handler = make({ deliver: async () => { calls++; throw new Error('timeout'); } });
  const key = randomUUID();
  assert.equal((await handler(request(valid, key))).status, 503);
  assert.equal((await handler(request(valid, key))).status, 503);
  assert.equal(calls, 1);
});
await check('SMTP Gmail TLS, destinatário fixo e Reply-To', async () => {
  const env = { SMTP_USER: 'remetente@gmail.com', SMTP_PASS: 'senha ficticia', CONTACT_TO_EMAIL: 'destino@example.com' };
  let sent; let closed = false;
  const deliver = createSmtpDelivery(options => {
    assert.equal(options.host, 'smtp.gmail.com'); assert.equal(options.secure, true); assert.equal(options.requireTLS, true);
    assert.equal(options.logger, false); assert.equal(options.auth.pass, 'senhaficticia');
    return { sendMail: async mail => { sent = mail; return { messageId: 'mock-id', accepted: [env.CONTACT_TO_EMAIL], rejected: [] }; }, close: () => { closed = true; } };
  }, () => env);
  assert.equal((await deliver(contactEmail(valid, new Date()), valid, randomUUID())).id, 'mock-id');
  assert.equal(sent.from.address, env.SMTP_USER); assert.equal(sent.to, env.CONTACT_TO_EMAIL); assert.equal(sent.replyTo, valid.email); assert.ok(closed);
  await deliver(contactEmail(valid, new Date()), { ...valid, email: '' }, randomUUID());
  assert.ok(!('replyTo' in sent));
  assert.equal(smtpConfig({ ...env, SMTP_PORT: '587' }).transport.secure, false);
  assert.throws(() => smtpConfig({}), /SMTP/);
  assert.throws(() => smtpConfig({ ...env, CONTACT_TO_EMAIL: 'a@example.com\r\nBcc: x@example.com' }), /SMTP/);
});
await check('Host local normalizado pelo Next.js', async () => {
  assert.equal((await make()(request(valid, randomUUID(), { host: '127.0.0.1:3019', origin: 'http://127.0.0.1:3019' }))).status, 202);
  assert.equal((await make()(request(valid, randomUUID(), { host: 'site.example', origin: 'http://site.example' }))).status, 403);
});
await check('template escapado e texto simples', async () => {
  const message = 'Primeira linha\n<script>alert(1)</script> & á'.padEnd(2000, 'x');
  const mail = contactEmail({ ...valid, name: '<img src=x onerror=alert(1)>', message }, new Date('2026-11-08T12:30:00Z'));
  assert.ok(mail.html.includes('&lt;script&gt;')); assert.ok(!mail.html.includes('<script>')); assert.ok(!mail.html.includes('<img src=x'));
  assert.ok(mail.html.includes('#3C0009')); assert.ok(mail.html.includes('#DEB67A')); assert.ok(mail.text.includes('09:30:00'));
  assert.ok(!mail.html.includes('<img'));
  assert.ok(mail.html.includes('Horizonte Global Imóveis'));
  assert.ok(mail.html.includes('href="mailto:teste@example.com?subject='));
  assert.ok(mail.html.includes('href="tel:%2B5524993292162"') || mail.html.includes('href="tel:+5524993292162"'));
  assert.ok(mail.html.includes('href="https://wa.me/5524993292162"'));
  assert.ok(mail.html.includes('CRECI: 12615')); assert.ok(mail.html.includes('Estrada do Contorno, Km 63, Loja 26'));
  assert.ok(mail.html.includes('@media only screen and (max-width:620px)'));
  assert.ok(mail.html.includes('class="contact-column"'));
  assert.ok(mail.html.includes('Primeira linha<br>&lt;script&gt;'));
  assert.ok(mail.text.includes('E-mail: imoveis@horizonteglobalnegocios.com.br'));
  assert.ok(mail.text.includes(message));
  await writeFile(path.resolve('.qa/contact/email-preview.html'), mail.html);
});
await check('template sem email responde por telefone e sem telefone responde por email', async () => {
  const noEmail = contactEmail({ ...valid, email: '' }, new Date());
  assert.ok(noEmail.html.includes('Ligar para o interessado'));
  assert.ok(noEmail.html.includes('href="tel:+5524993292162"'));
  assert.ok(!/href="mailto:[^"]+">Responder ao interessado/.test(noEmail.html));
  const noPhone = contactEmail({ ...valid, phone: '' }, new Date());
  assert.ok(noPhone.html.includes('Responder ao interessado'));
  assert.ok(noPhone.html.includes('Telefone</td>'));
  assert.ok(noPhone.html.includes('Não informado'));
});
await check('logs sem dados pessoais', async () => {
  const serialized = JSON.stringify(logs);
  for (const value of [valid.email, valid.name, valid.message, 'segredo interno']) assert.ok(!serialized.includes(value));
  assert.ok(logs.every(entry => entry.requestId && entry.timestamp && entry.status));
});
console.log(`${checks} verificações aprovadas. Sem rede externa ou envio real de email.`);
