import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const base = process.env.QA_BASE_URL || 'http://127.0.0.1:3021';
const directory = path.resolve('.qa/i18n');
await mkdir(directory, { recursive: true });
const chrome = spawn(process.env.QA_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=9239', `--user-data-dir=${path.join(directory, 'chrome-profile')}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let socket; let send;
const results = [];
const requests = [];
try {
  let targets;
  for (let attempt = 0; attempt < 50; attempt++) { try { targets = await (await fetch('http://127.0.0.1:9239/json')).json(); break; } catch { await new Promise(resolve => setTimeout(resolve, 100)); } }
  assert.ok(targets, 'Chrome indisponível');
  socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let sequence = 0; const pending = new Map(); const exceptions = [];
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.id) { const task = pending.get(message.id); pending.delete(message.id); message.error ? task.reject(message.error) : task.resolve(message.result); }
    if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails.text);
    if (message.method === 'Fetch.requestPaused') requests.push(message.params);
  };
  send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++sequence; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params })); });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const wait = async condition => {
    for (let attempt = 0; attempt < 100; attempt++) { try { if (await evaluate(condition)) return; } catch {} await new Promise(resolve => setTimeout(resolve, 100)); }
    throw new Error(`Timeout: ${condition}`);
  };
  const waitRequest = async () => {
    for (let attempt = 0; attempt < 100 && !requests.length; attempt++) await new Promise(resolve => setTimeout(resolve, 100));
    assert.equal(requests.length, 1);
    return requests.shift();
  };
  const fulfill = (request, status) => send('Fetch.fulfillRequest', { requestId: request.requestId, responseCode: status, responseHeaders: [{ name: 'Content-Type', value: 'application/json' }], body: Buffer.from(JSON.stringify(status === 202 ? { ok: true } : { error: 'Mock failure' })).toString('base64') });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "sessionStorage.setItem('serra_intro_seen','1')" });
  await send('Fetch.enable', { patterns: [{ urlPattern: '*api/contact*', requestStage: 'Request' }, { urlPattern: '*script.google*', requestStage: 'Request' }] });
  const route = { 'pt-BR': '/contato', 'pt-PT': '/pt-PT/contacto', en: '/en/contact' };
  for (const locale of ['pt-BR', 'pt-PT', 'en']) {
    const messages = JSON.parse(await readFile(`messages/${locale}.json`, 'utf8'));
    for (const width of [1440, 820, 390, 320]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width < 700 });
      await send('Page.navigate', { url: base + route[locale] + '?utm_source=qa#conteudo' });
      await wait(`document.documentElement.lang===${JSON.stringify(locale)} && !!document.querySelector('.inquiry-form button:not(:disabled)')`);
      await evaluate('document.fonts.ready.then(() => true)');
      await wait("Array.from(document.querySelectorAll('header img')).every(image => image.complete)");
      const layout = await evaluate("(()=>{const c=document.querySelector('.header__contact').getBoundingClientRect();const l=document.querySelector('.language-switcher summary').getBoundingClientRect();return{overflow:document.documentElement.scrollWidth>innerWidth,ctaVisible:c.width>0,selectorAfterButton:l.left>=c.right,headerWidth:document.querySelector('header').scrollWidth,viewport:innerWidth};})()");
      assert.equal(layout.overflow, false, JSON.stringify({ locale, width, layout })); assert.ok(layout.ctaVisible && layout.selectorAfterButton);
      await evaluate("document.querySelector('.language-switcher summary').click(); true");
      assert.equal(await evaluate("document.querySelectorAll('.language-switcher nav a').length"), 3);
      const translatedLink = await evaluate("document.querySelector('.language-switcher a[hreflang=en]').getAttribute('href')");
      assert.equal(translatedLink, '/en/contact?utm_source=qa#conteudo');
      if (width === 1440) {
        const menuShot = await send('Page.captureScreenshot', { format: 'png' });
        await writeFile(path.join(directory, `language-menu-${locale}.png`), Buffer.from(menuShot.data, 'base64'));
      }
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      assert.equal(await evaluate("document.querySelector('.language-switcher').open"), false);
      await evaluate("document.querySelector('.inquiry-form').requestSubmit(); true");
      await wait(`document.querySelector('#inquiry-feedback').textContent.includes(${JSON.stringify(messages.validation.requiredName)})`);
      assert.equal(await evaluate('document.activeElement.id'), 'inquiry-name');
      await evaluate("(()=>{const f=document.querySelector('.inquiry-form');f.elements.name.value='QA';f.elements.email.value='qa@example.com';f.elements.phone.value='(24) 99999-9999';f.elements.interest.value='buy';f.requestSubmit();return true;})()");
      const request = await waitRequest();
      assert.equal(JSON.parse(request.request.postData).interest, 'buy');
      assert.equal(await evaluate("document.querySelector('.inquiry-form button').disabled"), true);
      await fulfill(request, 202);
      await wait(`document.querySelector('#inquiry-feedback').textContent===${JSON.stringify(messages.contact.success)}`);
      assert.equal(await evaluate("document.querySelector('#inquiry-name').value"), '');
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      await writeFile(path.join(directory, `${locale}-${width}.png`), Buffer.from(shot.data, 'base64'));
      results.push({ locale, width, layout: true, selector: true, translatedValidation: true, smtpMock: true });
    }
  }
  // Follow a selector link to ensure the target page and URL state survive the change.
  await evaluate("document.querySelector('.language-switcher').open=true;document.querySelector('.language-switcher a[hreflang=\"pt-PT\"]').click();true");
  await wait("document.documentElement.lang==='pt-PT' && location.pathname==='/pt-PT/contacto'");
  assert.equal(await evaluate("location.search+location.hash"), '?utm_source=qa#conteudo');
  results.push({ switchPreservesPageQueryAndHash: true });
  for (const [locale, home] of [['pt-BR', '/'], ['pt-PT', '/pt-PT'], ['en', '/en']]) {
    await send('Page.navigate', { url: base + home });
    await wait(`document.documentElement.lang==='${locale}' && document.querySelector('.home-experience')?.dataset.introPhase==='complete'`);
    assert.equal(await evaluate('document.documentElement.scrollWidth>innerWidth'), false);
    assert.equal(await evaluate("new URL(document.querySelector('.hero__actions a').href).pathname"), route[locale]);
    await send('Emulation.setScriptExecutionDisabled', { value: true });
    await send('Page.reload'); await wait("document.readyState==='complete'");
    assert.equal(await evaluate("getComputedStyle(document.querySelector('.home-experience__content')).visibility"), 'visible');
    await send('Emulation.setScriptExecutionDisabled', { value: false });
    results.push({ locale, homeWithoutJavaScript: true });
  }
  assert.deepEqual(exceptions, []);
  assert.equal(requests.length, 0);
  await writeFile(path.join(directory, 'results.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
} finally { if (send) { try { await send('Browser.close'); } catch {} } socket?.close(); chrome.kill(); }
