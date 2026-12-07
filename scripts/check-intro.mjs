// Browser check of the home hero reveal (no entry screen). Read-only.
// Usage: QA_BASE_URL=http://localhost:3000 node scripts/check-intro.mjs
// CHROME_PATH overrides the Chrome executable (default: Windows install path).
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const directory = path.resolve('.qa/intro');
await mkdir(directory, { recursive: true });
const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const chrome = spawn(chromePath, ['--headless=new', '--disable-gpu', '--no-first-run', '--mute-audio', '--remote-debugging-port=9226', `--user-data-dir=${path.join(directory, 'chrome-profile')}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
const baseUrl = process.env.QA_BASE_URL || 'http://localhost:3001';
let socket;
try {
  let targets;
  for (let i = 0; i < 40; i++) { try { targets = await (await fetch('http://127.0.0.1:9226/json')).json(); break; } catch { await new Promise(r => setTimeout(r, 250)); } }
  socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map();
  const exceptions = [];
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails);
    if (message.id) { const callback = pending.get(message.id); pending.delete(message.id); message.error ? callback.reject(message.error) : callback.resolve(message.result); }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => { const current = ++id; pending.set(current, { resolve, reject }); socket.send(JSON.stringify({ id: current, method, params })); });
  const evaluate = async expression => { const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails)); return result.result.value; };
  const wait = async (expression, timeout = 10000) => {
    const deadline = Date.now() + timeout;
    while (Date.now() < deadline) { try { if (await evaluate(expression)) return; } catch { /* Navigation can replace the execution context. */ } await new Promise(r => setTimeout(r, 100)); }
    throw new Error(`Tempo esgotado: ${expression}`);
  };
  const capture = async name => { const shot = await send('Page.captureScreenshot', { format: 'png' }); await writeFile(path.join(directory, `${name}.png`), Buffer.from(shot.data, 'base64')); };
  const click = async selector => {
    const bounds = await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};})()`);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...bounds });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...bounds });
  };
  const state = () => evaluate(`(()=>{const root=document.querySelector('.home-experience');const image=root.querySelector('.home-intro-scene__image');const r=image.getBoundingClientRect();const opacity=s=>Number(getComputedStyle(document.querySelector(s)).opacity);const audio=root.querySelector('audio');return{ready:root.dataset.introReady,filter:getComputedStyle(image).filter,scale:new DOMMatrixReadOnly(getComputedStyle(image).transform).a,covers:r.left<=1&&r.right>=document.documentElement.clientWidth-1&&r.top<=1,heading:opacity('#hero-heading'),title:opacity('.hero__title'),header:opacity('.home-experience .header'),entryScreen:!!document.querySelector('.home-intro-entry'),locked:getComputedStyle(document.documentElement).overflow==='hidden'||getComputedStyle(document.body).overflow==='hidden',overflow:document.documentElement.scrollWidth>innerWidth,audioPaused:audio.paused,mp3Requests:performance.getEntriesByType('resource').filter(e=>e.name.endsWith('.mp3')).length};})()`);
  await send('Page.enable');
  await send('Runtime.enable');

  for (const [width, height] of [[1440, 810], [390, 844]]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 700 });
    await send('Page.navigate', { url: `${baseUrl}/` });
    await wait("!!document.querySelector('.home-experience')");
    const first = await state();
    if (first.entryScreen || first.locked) throw new Error(`${width}: a página não deve ter tela de entrada nem rolagem travada.`);
    if (first.heading < 1 || first.title < 1 || first.header < 1) throw new Error(`${width}: header e texto do hero devem estar visíveis desde o início.`);
    await wait("document.querySelector('.home-experience').dataset.introReady==='true'");
    await new Promise(r => setTimeout(r, 3000));
    const settled = await state();
    console.log(JSON.stringify({ width, height, first, settled }));
    if (!settled.covers || settled.overflow) throw new Error(`${width}: a foto deve cobrir o hero sem overflow horizontal.`);
    if (settled.filter !== 'blur(0px)' && settled.filter !== 'none') throw new Error(`${width}: a foto deve terminar nítida.`);
    if (Math.abs(settled.scale - 1.08) > 0.005) throw new Error(`${width}: o zoom deve terminar em 1.08.`);
    if (!settled.audioPaused || settled.mp3Requests) throw new Error(`${width}: o som não pode tocar nem baixar sem clique.`);
    await capture(`hero-${width}`);
  }

  // Sound starts only from the button and can be turned off again.
  await click('.intro-sound-control__button');
  await wait("!document.querySelector('.home-experience audio').paused || document.querySelector('.intro-sound-control__status').textContent!==''", 8000);
  console.log('Som após clique:', await evaluate("document.querySelector('.home-experience audio').paused ? document.querySelector('.intro-sound-control__status').textContent : 'tocando'"));
  await click('.intro-sound-control__button');
  await wait("document.querySelector('.intro-sound-control__button').getAttribute('aria-pressed')==='false'", 5000);

  // Reduced motion: final frame immediately, no blur.
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.navigate', { url: `${baseUrl}/` });
  await wait("document.querySelector('.home-experience')?.dataset.introReady==='true'");
  const reduced = await state();
  if (reduced.filter !== 'none' && reduced.filter !== 'blur(0px)') throw new Error('Movimento reduzido: a foto deve aparecer sem desfoque.');

  if (exceptions.length) throw new Error(`Exceções de JavaScript: ${JSON.stringify(exceptions).slice(0, 500)}`);
  console.log('OK hero: conteúdo visível desde o início, foto revelada com zoom e foco, sem trava de rolagem, som só por clique, movimento reduzido.');
  await send('Browser.close');
} finally { socket?.close(); chrome.kill(); }
