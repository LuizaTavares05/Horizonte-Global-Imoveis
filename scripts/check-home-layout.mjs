import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const directory = path.resolve('.qa/home-layout');
await mkdir(directory, { recursive: true });
const chrome = spawn(process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--mute-audio', '--no-first-run', '--remote-debugging-port=9237', `--user-data-dir=${directory}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let socket;
try {
  let targets;
  for (let i = 0; i < 40; i++) {
    try { targets = await (await fetch('http://127.0.0.1:9237/json')).json(); break; }
    catch { await new Promise(resolve => setTimeout(resolve, 250)); }
  }
  socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
  await new Promise(resolve => { socket.onopen = resolve; });
  let id = 0;
  const pending = new Map();
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (!message.id) return;
    const callback = pending.get(message.id);
    pending.delete(message.id);
    message.error ? callback.reject(message.error) : callback.resolve(message.result);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const current = ++id; pending.set(current, { resolve, reject });
    socket.send(JSON.stringify({ id: current, method, params }));
  });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error('Browser evaluation failed');
    return result.result.value;
  };
  await send('Page.enable');
  await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `
    window.layoutShifts = [];
    new PerformanceObserver(list => { for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.layoutShifts.push(entry.value); }).observe({type:'layout-shift',buffered:true});
  ` });
  for (const [width, height] of [[1440, 900], [390, 844], [390, 667]]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 700 });
    await send('Page.navigate', { url: `${process.env.QA_BASE_URL || 'http://127.0.0.1:3025'}/?layout=${width}-${height}` });
    let ready = false;
    for (let i = 0; i < 100; i++) {
      await new Promise(resolve => setTimeout(resolve, 100));
      ready = await evaluate(`document.querySelector('.home-experience')?.dataset.introReady === 'true'`);
      if (ready) break;
    }
    if (!ready) throw new Error('Hero photo did not become ready');
    await new Promise(resolve => setTimeout(resolve, 3500));
    const result = await evaluate(`(() => {
      const scene = document.querySelector('.home-intro-scene').getBoundingClientRect();
      const image = document.querySelector('.home-intro-scene__image').getBoundingClientRect();
      const header = document.querySelector('.home-experience .header').getBoundingClientRect();
      return {cls: window.layoutShifts.reduce((sum,value)=>sum+value,0), covers: image.left <= scene.left+1 && image.top <= scene.top+1 && image.right >= scene.right-1 && image.bottom >= scene.bottom-1, headerWidth: header.width, viewport: document.documentElement.clientWidth, overflow: document.documentElement.scrollWidth > innerWidth};
    })()`);
    console.log(JSON.stringify({ width, height, ...result }));
    if (result.cls > 0.1 || !result.covers || result.overflow) throw new Error('Layout regression');
    if (Math.abs(result.headerWidth - result.viewport) > 1) throw new Error('Header must span the viewport');
  }
  await send('Browser.close');
} finally { socket?.close(); chrome.kill(); }
