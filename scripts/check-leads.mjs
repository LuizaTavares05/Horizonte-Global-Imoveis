import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { stripTypeScriptTypes } from 'node:module';

// Contract tests without external requests or additional dependencies.
const source = await readFile(new URL('../src/lib/leads.ts', import.meta.url), 'utf8');
const compiled = stripTypeScriptTypes(source).replace(/^export /gm, '') + '\nObject.assign(exports, { captureLeadAttribution, enviarLead });';
const key = 'horizonte.leads.utm.v1';
const endpoint = 'https://leads.example.test/exec';
function fixture({ blocked = false, stored = null, url = '?utm_source=teste&utm_medium=cpc&utm_campaign=aceite', configured = true } = {}) {
  const entries = new Map(stored === null ? [] : [[key, stored]]);
  const requests = [];
  let response = { ok: true };
  const browser = { location: { search: url } };
  Object.defineProperty(browser, 'sessionStorage', { get() {
    if (blocked) throw new Error('Storage blocked');
    return { setItem: (name, value) => entries.set(name, value), getItem: name => entries.get(name) ?? null };
  } });
  const exports = {};
  vm.runInNewContext(compiled, {
    exports, window: browser, URL, URLSearchParams, AbortController, setTimeout, clearTimeout, Error, TypeError,
    process: { env: { NEXT_PUBLIC_LEADS_URL: configured ? endpoint : '' } },
    fetch: async (url, options) => { requests.push({ url, options }); if (response === 'offline') throw new TypeError('offline'); return { ok: true, json: async () => { if (response === 'invalid-json') throw new SyntaxError(); return response; } }; },
  });
  return { api: exports, requests, entries, browser, reply: value => { response = value; } };
}
const plain = value => JSON.parse(JSON.stringify(value));
const expected = { utm_source: 'teste', utm_medium: 'cpc', utm_campaign: 'aceite' };
const a = fixture();
assert.deepEqual(plain(a.api.captureLeadAttribution()), expected);
assert.deepEqual(JSON.parse(a.entries.get(key)), expected);
a.browser.location.search = '';
assert.deepEqual(plain(a.api.captureLeadAttribution()), expected, 'Navigation must retain UTMs');
assert.deepEqual(plain(await a.api.enviarLead(' pessoa@example.com ', 'novidades')), { ok: true });
const { url, options } = a.requests[0];
assert.equal(url, endpoint);
assert.equal(options.method, 'POST');
assert.equal(Object.hasOwn(options, 'headers'), false, 'No explicit headers allowed');
assert.equal(Object.hasOwn(options, 'mode'), false, 'Do not use no-cors');
assert.equal(new Request(url, options).headers.get('content-type'), 'text/plain;charset=UTF-8');
assert.deepEqual(JSON.parse(options.body), { email: 'pessoa@example.com', website: '', origem: 'novidades', ...expected });
a.reply({ ok: true, repetido: true });
assert.equal((await a.api.enviarLead('pessoa@example.com', 'novidades')).repetido, true);
const before = a.requests.length;
await assert.rejects(a.api.enviarLead('invalid', 'novidades'), /Confira o email/);
assert.equal(a.requests.length, before, 'Invalid email must not make a request');
a.reply({ ok: false, erro: 'E-mail inválido' });
await assert.rejects(a.api.enviarLead('pessoa@example.com', 'novidades'), /Confira o email/);
a.reply({ ok: false, erro: 'Falha ao salvar' });
await assert.rejects(a.api.enviarLead('pessoa@example.com', 'novidades'), /Não foi possível salvar/);
a.reply('invalid-json');
await assert.rejects(a.api.enviarLead('pessoa@example.com', 'novidades'), /Não foi possível confirmar/);
a.reply('offline');
await assert.rejects(a.api.enviarLead('pessoa@example.com', 'novidades'), /Confira sua conexão/);
const blocked = fixture({ blocked: true });
blocked.api.captureLeadAttribution(); blocked.browser.location.search = '';
assert.deepEqual(plain(blocked.api.captureLeadAttribution()), expected, 'Blocked storage must preserve in-memory attribution');
const restored = fixture({ stored: JSON.stringify(expected), url: '' });
assert.deepEqual(plain(restored.api.captureLeadAttribution()), expected, 'Reload must restore session attribution');
restored.browser.location.search = '?utm_source=nova';
assert.deepEqual(plain(restored.api.captureLeadAttribution()), { utm_source: 'nova', utm_medium: null, utm_campaign: null }, 'New campaign must not mix with old campaign');
const damaged = fixture({ stored: '{invalid', url: '' });
assert.deepEqual(plain(damaged.api.captureLeadAttribution()), { utm_source: null, utm_medium: null, utm_campaign: null });
await damaged.api.enviarLead('pessoa@example.com', 'outra-lp', 'bot-value');
assert.equal(JSON.parse(damaged.requests[0].options.body).website, 'bot-value', 'Honeypot must be forwarded to the script');
const missing = fixture({ configured: false });
await assert.rejects(missing.api.enviarLead('pessoa@example.com', 'novidades'), /temporariamente indisponível/);
assert.equal(missing.requests.length, 0);
const extra = fixture({ stored: JSON.stringify({ ...expected, email: 'other@example.com', website: 'unexpected' }), url: '' });
await extra.api.enviarLead('pessoa@example.com', 'novidades');
assert.equal(JSON.parse(extra.requests[0].options.body).email, 'pessoa@example.com');
assert.equal(JSON.parse(extra.requests[0].options.body).website, '');
console.log('Lead contract checks passed: payload, no headers, UTMs, persistence, blocked storage, repeat, validation, errors and honeypot. No external requests.');
const formSource = await readFile(new URL('../src/components/forms/newsletter-form.tsx', import.meta.url), 'utf8');
assert.match(formSource, /name="newsletter_check"[^>]*\bdisabled\b/, 'Honeypot must be excluded from FormData to prevent autofill false positives');
assert.match(formSource, /get\('newsletter_check'\) \?\? ''/, 'Absent disabled field must become an empty backend honeypot');
assert.ok(!formSource.includes('name="website"'), 'Avoid the autofill-prone website field');
console.log('Newsletter autofill regression guard passed.');
