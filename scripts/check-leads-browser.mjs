import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const base = process.env.QA_BASE_URL || 'http://localhost:3016';
const live = process.argv.includes('--live');
const locale = process.env.QA_LOCALE || 'pt-BR';
assert.ok(['pt-BR', 'pt-PT', 'en'].includes(locale));
const copy = JSON.parse(await readFile(`messages/${locale}.json`, 'utf8'));
const homePath = { 'pt-BR': '/', 'pt-PT': '/pt-PT', en: '/en' }[locale];
const newsPath = { 'pt-BR': '/novidades', 'pt-PT': '/pt-PT/novidades', en: '/en/news' }[locale];
const directory = path.resolve('.qa/leads', locale);
await mkdir(directory, { recursive: true });
const chrome = process.env.QA_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=9237', `--user-data-dir=${path.join(directory, 'chrome-profile')}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let socket;
let send;
const results = { live, checks: [], realRequests: [], realResponses: [], preflights: [], errors: [] };
try {
  let targets;
  for (let i = 0; i < 60; i++) {
    try { targets = await (await fetch('http://127.0.0.1:9237/json')).json(); break; }
    catch { await new Promise(resolve => setTimeout(resolve, 200)); }
  }
  if (!targets) throw new Error('Chrome indisponível.');
  socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let sequence = 0;
  const pending = new Map();
  const paused = [];
  let mock = true;
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.id) { const callback = pending.get(message.id); pending.delete(message.id); message.error ? callback.reject(message.error) : callback.resolve(message.result); }
    if (message.method === 'Runtime.exceptionThrown') results.errors.push(message.params.exceptionDetails.text);
    if (message.method === 'Fetch.requestPaused') paused.push(message.params);
    if (message.method === 'Network.requestWillBeSent' && /script\.google(?:usercontent)?\.com/.test(message.params.request.url)) {
      const request = message.params.request;
      if (request.method === 'OPTIONS') results.preflights.push(request.url);
      if (!mock && request.method === 'POST') results.realRequests.push({ requestId: message.params.requestId, url: request.url, method: request.method, body: JSON.parse(request.postData), headers: request.headers });
    }
  };
  socket.onclose = event => { for (const callback of pending.values()) callback.reject(new Error(`CDP closed: ${event.code}`)); };
  send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++sequence; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params })); });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const wait = async expression => {
    const deadline = Date.now() + 30000;
    while (Date.now() < deadline) { try { if (await evaluate(expression)) return; } catch {} await new Promise(resolve => setTimeout(resolve, 100)); }
    throw new Error(`Tempo esgotado: ${expression}; ${await evaluate("document.querySelector('#newsletter-feedback')?.textContent")}`);
  };
  const waitPaused = async () => {
    const deadline = Date.now() + 15000;
    while (!paused.length && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 100));
    assert.ok(paused.length, 'Nenhum POST interceptado. Confira NEXT_PUBLIC_LEADS_URL no build.');
    return paused.shift();
  };
  const fulfill = (request, body) => send('Fetch.fulfillRequest', { requestId: request.requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: 'application/json' }, { name: 'Access-Control-Allow-Origin', value: new URL(base).origin }], body: Buffer.from(JSON.stringify(body)).toString('base64') });
  const fill = async value => {
    await evaluate("document.querySelector('#newsletter-email').focus()");
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'a', code: 'KeyA', modifiers: 2, windowsVirtualKeyCode: 65 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'a', code: 'KeyA', modifiers: 2, windowsVirtualKeyCode: 65 });
    await send('Input.insertText', { text: value });
  };
  const submit = () => evaluate("document.querySelector('.newsletter-form button[type=submit]').click()");
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "sessionStorage.setItem('serra_intro_seen','1');sessionStorage.removeItem('horizonte.leads.utm.v1');window.__leadFetches=[];const nativeFetch=window.fetch;window.fetch=async function(...args){const r=await nativeFetch.apply(this,args);if(String(args[0]).includes('script.google.com')){try{window.__leadFetches.push(await r.clone().json())}catch{}}return r;}" });
  await send('Fetch.enable', { patterns: [{ urlPattern: 'https://script.google.com/*', requestStage: 'Request' }] });
  await send('Page.navigate', { url: `${base}${homePath}?utm_source=teste&utm_medium=cpc&utm_campaign=aceite` });
  await wait("document.querySelector('.home-experience')?.dataset.introPhase==='complete'&&sessionStorage.getItem('horizonte.leads.utm.v1')!==null");
  await evaluate(`document.querySelector('header a[href="${newsPath}#conteudo"]').click()`);
  await wait(`location.pathname==='${newsPath}'&&!document.querySelector('.newsletter-form button').disabled`);
  assert.equal(await evaluate("location.search"), '', 'Navigation should remove URL UTMs while retaining attribution');
  assert.ok(await evaluate("(()=>{const e=document.querySelector('[name=newsletter_check]'),w=e.parentElement;e.value='browser-autofill';return e.disabled&&e.tabIndex===-1&&e.autocomplete==='off'&&w.getAttribute('aria-hidden')==='true'&&getComputedStyle(w).display!=='none'&&w.getBoundingClientRect().right<0&&!new FormData(document.querySelector('.newsletter-form')).has('newsletter_check');})()"));
  await fill('invalid'); await submit();
  assert.equal(await evaluate("document.querySelector('.newsletter-form').checkValidity()"), false);
  assert.equal(paused.length, 0);
  results.checks.push('invalid email blocked before request', 'honeypot hidden off-screen and excluded from keyboard/ARIA');
  await fill('qa@example.com'); await submit();
  const failed = await waitPaused();
  assert.deepEqual(JSON.parse(failed.request.postData), { email: 'qa@example.com', website: '', origem: 'novidades', utm_source: 'teste', utm_medium: 'cpc', utm_campaign: 'aceite' });
  assert.ok(await evaluate(`document.querySelector('.newsletter-form button').disabled&&document.querySelector('#newsletter-email').disabled&&document.querySelector('.newsletter-form button').textContent.includes(${JSON.stringify(copy.news.sending)})`));
  await submit();
  assert.equal(paused.length, 0, 'Double click must not start another request');
  await fulfill(failed, { ok: false, erro: 'Falha ao salvar' });
  await wait(`document.querySelector('.newsletter-form button').textContent.includes(${JSON.stringify(copy.common.retry)})`);
  assert.equal(await evaluate("document.querySelector('#newsletter-email').value"), 'qa@example.com');
  results.checks.push('UTMs preserved across SPA navigation', 'payload contract', 'sending state and double-click guard', 'error preserves email and offers retry');
  await submit();
  const retry = await waitPaused();
  await fulfill(retry, { ok: true, repetido: true });
  await wait(`document.querySelector('#newsletter-feedback').textContent===${JSON.stringify(copy.news.success)}`);
  assert.equal(await evaluate("document.querySelector('#newsletter-email').value"), '');
  results.checks.push('duplicate response treated as success');
  if (live) {
    mock = false;
    await send('Fetch.disable');
    const email = `aceite.horizonte.${Date.now()}@example.com`;
    results.testEmail = email;
    await fill(email); await submit();
    await wait("!document.querySelector('.newsletter-form button').disabled");
    results.realResponses = await evaluate('window.__leadFetches.slice(2)');
    assert.ok(await evaluate("document.querySelector('#newsletter-feedback').textContent.includes('Pronto!')"), 'First live POST did not confirm success');
    assert.equal(results.realResponses[0]?.ok, true);
    assert.notEqual(results.realResponses[0]?.repetido, true, 'Unique test email should be new');
    await fill(email); await submit();
    await wait("!document.querySelector('.newsletter-form button').disabled");
    results.realResponses = await evaluate('window.__leadFetches.slice(2)');
    assert.ok(await evaluate("document.querySelector('#newsletter-feedback').textContent.includes('Pronto!')"));
    assert.equal(results.realResponses[1]?.ok, true);
    assert.equal(results.realResponses[1]?.repetido, true, 'Second live POST should be duplicate');
    assert.equal(results.realRequests.length, 2);
    for (const request of results.realRequests) {
      assert.deepEqual(request.body, { email, website: '', origem: 'novidades', utm_source: 'teste', utm_medium: 'cpc', utm_campaign: 'aceite' });
      assert.ok(Object.entries(request.headers).every(([name, value]) => name.toLowerCase() !== 'content-type' || value.toLowerCase().startsWith('text/plain')));
    }
    results.checks.push('two real POSTs: new lead and duplicate, exact UTMs and origem');
  }
  assert.equal(results.preflights.length, 0, 'Unexpected OPTIONS preflight');
  results.checks.push('no OPTIONS preflight');
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  await writeFile(path.join(directory, 'newsletter.png'), Buffer.from(shot.data, 'base64'));
  await writeFile(path.join(directory, 'browser-results.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
} catch (error) {
  results.failure = String(error);
  if (send) { try { const shot = await send('Page.captureScreenshot', { format: 'png' }); await writeFile(path.join(directory, 'failure.png'), Buffer.from(shot.data, 'base64')); } catch {} }
  await writeFile(path.join(directory, 'browser-results.json'), JSON.stringify(results, null, 2));
  throw error;
} finally { if (send) { try { await send('Browser.close'); } catch {} } socket?.close(); browser.kill(); }
