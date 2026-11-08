import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const directory = path.resolve('.qa/intro');
await mkdir(directory, { recursive: true });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=9226', `--user-data-dir=${path.join(directory, 'chrome-profile')}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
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
  const state = () => evaluate("(()=>{const root=document.querySelector('.home-experience');const image=root.querySelector('.home-intro-scene__image');const r=image.getBoundingClientRect();const audio=root.querySelector('audio');return{phase:root.dataset.introPhase,source:getComputedStyle(image).backgroundImage,sourceUnchanged:window.__introImage===image,viewport:{width:document.documentElement.clientWidth,height:innerHeight},image:{left:r.left,right:r.right,top:r.top,bottom:r.bottom},covers:r.left<=1&&r.right>=document.documentElement.clientWidth-1&&r.top<=1&&r.bottom>=innerHeight-1,overflow:document.documentElement.scrollWidth>innerWidth,locked:getComputedStyle(document.documentElement).overflow==='hidden',inert:root.querySelector('.home-experience__content').inert,headerVisible:getComputedStyle(root.querySelector('header')).visibility==='visible',sceneWillChange:getComputedStyle(image).willChange,seen:sessionStorage.getItem('serra_intro_seen'),audioPaused:audio.paused,audioTime:audio.currentTime,audioVolume:audio.volume,audioCount:document.querySelectorAll('audio').length,mp3Requests:performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.mp3')).length};})()");
  await send('Page.enable');
  await send('Runtime.enable');
  const results = [];

  async function fresh(width, height, reduced = false) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 700 });
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] });
    await send('Page.navigate', { url: baseUrl });
    await wait("!!document.querySelector('.home-experience')");
    await evaluate("sessionStorage.removeItem('serra_intro_seen')");
    await send('Page.reload');
    await wait("document.querySelector('.home-experience')?.dataset.introPhase==='entry' && !document.querySelector('.home-intro-entry .button').disabled");
    await evaluate("window.__introImage=document.querySelector('.home-intro-scene__image'); true");
  }

  for (const [width, height] of [[1440, 810], [1920, 1080], [390, 844]]) {
    await fresh(width, height);
    const entry = await state();
    if (!entry.locked || !entry.inert || entry.mp3Requests !== 0 || entry.audioCount !== 1) throw new Error(`Entrada inválida: ${JSON.stringify(entry)}`);
    const singleAction = await evaluate("document.querySelectorAll('.home-intro-entry button').length===1 && document.querySelector('.home-intro-entry .button').textContent==='Venha viver essa experiência'");
    if (!singleAction) throw new Error('A entrada deve ter somente o CTA aprovado.');
    await capture(`entry-${width}`);
    await click('.home-intro-entry .button');
    await wait("document.querySelector('.home-experience').dataset.introPhase==='complete'");
    const finished = await state();
    if (!finished.covers || finished.overflow || finished.locked || finished.inert || !finished.headerVisible || !finished.sourceUnchanged || finished.audioPaused || finished.sceneWillChange !== 'auto') throw new Error(`Final inválido: ${JSON.stringify(finished)}`);
    const restoredHero = await evaluate("getComputedStyle(document.querySelector('.home-experience > .home-intro-scene')).position==='absolute' && getComputedStyle(document.querySelector('header')).backdropFilter==='none'");
    if (!restoredHero) throw new Error('Fundo do hero ou área sem blur do header não foi preservado.');
    await capture(`home-final-${width}`);
    results.push({ viewport: `${width}x${height}`, entry, finished });
    await send('Page.reload');
    await wait("document.querySelector('.home-experience')?.dataset.introPhase==='complete'");
    const reloaded = await state();
    if (!reloaded.audioPaused || reloaded.locked) throw new Error('Recarregar não pulou a intro silenciosamente.');
    results.push({ viewport: width, sessionReload: true });
  }

  await fresh(1440, 810);
  await click('.home-intro-entry .button');
  await wait("document.querySelector('.home-experience').dataset.introPhase==='complete'");
  await wait("!document.querySelector('.home-experience > audio').paused && document.querySelector('.home-experience > audio').currentTime>0");
  await new Promise(r => setTimeout(r, 400));
  const soundStarted = await state();
  await evaluate("window.scrollTo({top:30,behavior:'instant'})");
  await wait("document.querySelector('.home-experience > audio').paused");
  await evaluate("window.scrollTo({top:0,behavior:'instant'})");
  await wait("!document.querySelector('.home-experience > audio').paused");
  await click('.intro-sound-control__button');
  await wait("document.querySelector('.home-experience > audio').paused");
  await click('.intro-sound-control__button');
  await wait("!document.querySelector('.home-experience > audio').paused");
  await click('.intro-sound-control__button');
  await evaluate("Object.defineProperty(document,'visibilityState',{configurable:true,value:'hidden'});document.dispatchEvent(new Event('visibilitychange'));true");
  await wait("document.querySelector('.home-experience > audio').paused");
  await evaluate("delete document.visibilityState;document.dispatchEvent(new Event('visibilitychange'));true");
  results.push({ audioStarted: soundStarted.audioTime > 0, fadeVolume: soundStarted.audioVolume, scrollPauseAndResume: true, muteAndUnmute: true, pauseWhenHiddenDuringFade: true });

  await fresh(390, 844, true);
  await click('.home-intro-entry .button');
  await wait("document.querySelector('.home-experience').dataset.introPhase==='complete'", 1500);
  results.push({ reducedMotion: true, state: await state() });
  await fresh(1440, 810);
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
  const keyboardEntry = await evaluate("document.activeElement === document.querySelector('.home-intro-entry .button')");
  if (!keyboardEntry) throw new Error('Foco não entrou nos controles da intro.');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await wait("document.querySelector('.home-experience').dataset.introPhase==='complete'");
  const skipped = await state();
  if (!skipped.audioPaused || skipped.locked || skipped.inert) throw new Error('Pular não liberou a home silenciosamente.');
  results.push({ keyboardEntry, skip: true });
  const blockedStorage = await send('Page.addScriptToEvaluateOnNewDocument', { source: "Object.defineProperty(window,'sessionStorage',{configurable:true,get(){throw new DOMException('Blocked','SecurityError')}})" });
  await send('Page.reload');
  await wait("document.querySelector('.home-experience')?.dataset.introPhase==='entry' && !document.querySelector('.home-intro-entry .button').disabled");
  await click('.home-intro-entry .button');
  await wait("document.querySelector('.home-experience').dataset.introPhase==='complete'");
  results.push({ blockedStorageStillUsable: true });
  await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: blockedStorage.identifier });
  await send('Emulation.setScriptExecutionDisabled', { value: true });
  await send('Page.reload');
  await wait("document.readyState==='complete'");
  const noScript = await evaluate("(()=>{const c=document.querySelector('.home-experience__content');return {visible:getComputedStyle(c).visibility==='visible',notInert:!c.inert,entryHidden:getComputedStyle(document.querySelector('.home-intro-entry')).display==='none'};})()");
  if (!noScript.visible || !noScript.notInert || !noScript.entryHidden) throw new Error(`Fallback sem JS inválido: ${JSON.stringify(noScript)}`);
  results.push({ noScript });
  await send('Emulation.setScriptExecutionDisabled', { value: false });
  // Conversion paths: local-only message preparation; never open WhatsApp or submit leads.
  for (const width of [1440, 390, 320]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 700 });
    await send('Page.navigate', { url: `${baseUrl}/contato#conteudo` });
    await wait("!!document.querySelector('.inquiry-form button:not(:disabled)')");
    const contact = await evaluate("(()=>{const f=document.querySelector('.inquiry-form');const direct=document.querySelector('.service-page__heading a');return{overflow:document.documentElement.scrollWidth>innerWidth,direct:direct?.href,emailOptional:!f.elements.email.required,phoneOptional:!f.elements.phone.required};})()");
    if (contact.overflow || !contact.direct?.startsWith('https://wa.me/') || !contact.emailOptional || !contact.phoneOptional) throw new Error(`Contato inválido: ${JSON.stringify(contact)}`);
    await evaluate("(()=>{const f=document.querySelector('.inquiry-form');f.elements.name.value='Teste local';f.elements.interest.value='Comprar um imóvel';f.requestSubmit();return true;})()");
    await wait("!!document.querySelector('.inquiry-form__handoff a')");
    const prepared = await evaluate("(()=>{const u=new URL(document.querySelector('.inquiry-form__handoff a').href);return{text:u.searchParams.get('text'),host:u.hostname};})()");
    if (prepared.host !== 'wa.me' || !prepared.text.includes('Comprar um imóvel') || /Email:|Telefone:/.test(prepared.text)) throw new Error('Mensagem opcional inválida.');
    await capture(`contact-${width}`);
    results.push({ contactViewport: width, directWhatsApp: true, optionalFields: true, messagePreparedWithoutSending: true, overflow: contact.overflow });
  }
  if (exceptions.length) throw new Error(`Exceções no navegador: ${JSON.stringify(exceptions)}`);
  await writeFile(path.join(directory, 'flow-results.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
  await send('Browser.close');
} finally { socket?.close(); chrome.kill(); }
