import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const directory = path.resolve('.qa/references');
await mkdir(directory, { recursive: true });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=9224', `--user-data-dir=${path.join(directory, 'chrome-profile')}`, 'about:blank',
], { windowsHide: true, stdio: 'ignore' });
let socket;
try {
  let targets;
  for (let i = 0; i < 40; i++) {
    try { targets = await (await fetch('http://127.0.0.1:9224/json')).json(); break; } catch { await new Promise(r => setTimeout(r, 250)); }
  }
  const target = targets?.find(item => item.type === 'page');
  if (!target) throw new Error('Chrome indisponível.');
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map();
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.id) { const p = pending.get(message.id); pending.delete(message.id); message.error ? p.reject(message.error) : p.resolve(message.result); }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => { const current = ++id; pending.set(current, { resolve, reject }); socket.send(JSON.stringify({ id: current, method, params })); });
  const evaluate = async expression => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'https://mercury.com/' });
  await new Promise(r => setTimeout(r, 12000));
  const findings = [];
  for (const position of [0, 850, 1700, 2550, 3400]) {
    await evaluate(`window.scrollTo({ top: ${position}, behavior: 'instant' })`);
    const before = await evaluate("[...document.querySelectorAll('h1,h2,h3')].filter(el => {const r=el.getBoundingClientRect();return r.top<innerHeight && r.bottom>0;}).map(el => ({text:el.textContent.trim(), opacity:getComputedStyle(el).opacity, transform:getComputedStyle(el).transform}))");
    await new Promise(r => setTimeout(r, 1200));
    const snapshot = await evaluate("({ url:location.href,title:document.title,scrollY, height:document.documentElement.scrollHeight, headings:[...document.querySelectorAll('h1,h2,h3')].filter(el=>{const r=el.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0;}).map(el=>({text:el.textContent.trim(),opacity:getComputedStyle(el).opacity,transform:getComputedStyle(el).transform})), animations: document.getAnimations().slice(0,15).map(a=>({state:a.playState,duration:a.effect?.getTiming().duration,target:a.effect?.target?.tagName})), fixedElements:[...document.querySelectorAll('header,nav')].map(el=>({tag:el.tagName,position:getComputedStyle(el).position,background:getComputedStyle(el).backgroundColor,filter:getComputedStyle(el).backdropFilter})) })");
    findings.push({ requestedPosition: position, before, snapshot });
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    await writeFile(path.join(directory, `mercury-${position}.png`), Buffer.from(shot.data, 'base64'));
  }
  await writeFile(path.join(directory, 'mercury-scroll.json'), JSON.stringify(findings, null, 2));
  console.log(JSON.stringify(findings, null, 2));
  await send('Browser.close');
} finally { socket?.close(); chrome.kill(); }
