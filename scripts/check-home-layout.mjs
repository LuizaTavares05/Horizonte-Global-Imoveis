import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const directory = path.resolve('.qa/home-layout');
await mkdir(directory, { recursive: true });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--mute-audio', '--no-first-run', '--remote-debugging-port=9237', `--user-data-dir=${directory}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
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
    sessionStorage.removeItem('serra_intro_seen');
    window.layoutShifts = [];
    window.introScales = [];
    window.sceneFrames = [];
    const sampleScale = () => {
      const root = document.querySelector('.home-experience');
      const image = document.querySelector('.home-intro-scene__image');
      if (image) {
        const header = document.querySelector('.header');
        const headerBounds = header.getBoundingClientRect();
        const scene = document.querySelector('.home-intro-scene').getBoundingClientRect();
        const bounds = image.getBoundingClientRect();
        window.sceneFrames.push({phase: root.dataset.introPhase, headerY: headerBounds.y, headerWidth: headerBounds.width, headerX: headerBounds.x, headerVisible: Number(getComputedStyle(header).opacity) > .01 && getComputedStyle(header).visibility !== 'hidden' && Number(getComputedStyle(header.parentElement).opacity) > .01, width: scene.width, height: scene.height, x: scene.x, y: scene.y, imageX: bounds.x, imageY: bounds.y, imageWidth: bounds.width, time: performance.now()});
      }
      if (image && ['boot','entry'].includes(root?.dataset.introPhase)) {
        const transform = getComputedStyle(image).transform;
        window.introScales.push(transform === 'none' ? 1 : new DOMMatrixReadOnly(transform).a);
      }
      requestAnimationFrame(sampleScale);
    };
    requestAnimationFrame(sampleScale);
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
    if (!ready) throw new Error('Intro did not become ready');
    await new Promise(resolve => setTimeout(resolve, 3500));
    const result = await evaluate(`(() => {
      const scene = document.querySelector('.home-intro-scene').getBoundingClientRect();
      const image = document.querySelector('.home-intro-scene__image').getBoundingClientRect();
      const scales = window.introScales;
      const largestZoomStep = scales.reduce((max,scale,index)=>index ? Math.max(max, Math.abs(scale-scales[index-1])) : max, 0);
      return {cls: window.layoutShifts.reduce((sum,value)=>sum+value,0), firstScale: scales[0], largestZoomStep, covers: image.left <= scene.left+1 && image.top <= scene.top+1 && image.right >= scene.right-1 && image.bottom >= scene.bottom-1, logoPriority: document.querySelector('.home-intro-entry__logo').fetchPriority};
    })()`);
    console.log(JSON.stringify({ width, height, ...result }));
    if (result.cls > 0.1 || !result.covers || result.logoPriority !== 'high') throw new Error('Layout regression');
    if (Math.abs(result.firstScale - 1.02) > .001 || result.largestZoomStep > .005) throw new Error('Initial zoom jump');
    await evaluate(`document.querySelector('.home-intro-entry button').click()`);
    await new Promise(resolve => setTimeout(resolve, 4500));
    if (!await evaluate(`document.querySelector('.home-experience').dataset.introPhase === 'complete'`)) throw new Error('Entry transition did not complete');
    const geometry = await evaluate(`(() => {
      const frames = window.sceneFrames;
      let sceneJump = 0;
      let finishJump = 0;
      let headerJump = 0;
      const visibleHeaderFrames = frames.filter(frame => frame.headerVisible);
      const headerTravel = Math.max(...visibleHeaderFrames.map(frame=>frame.headerY)) - Math.min(...visibleHeaderFrames.map(frame=>frame.headerY));
      for (let i=1;i<frames.length;i++) {
        const a=frames[i-1], b=frames[i];
        if (a.headerVisible && b.headerVisible) headerJump=Math.max(headerJump,Math.abs(b.headerWidth-a.headerWidth),Math.abs(b.headerX-a.headerX));
        sceneJump=Math.max(sceneJump,Math.abs(b.width-a.width),Math.abs(b.height-a.height),Math.abs(b.x-a.x),Math.abs(b.y-a.y));
        if (b.phase==='complete' && a.phase==='transition') finishJump=Math.max(Math.abs(b.imageX-a.imageX),Math.abs(b.imageY-a.imageY),Math.abs(b.imageWidth-a.imageWidth));
      }
      return {sceneJump,finishJump,headerJump,headerTravel};
    })()`);
    console.log(JSON.stringify({width,height,...geometry}));
    if (geometry.sceneJump > 1 || geometry.finishJump > 1) throw new Error('Photo geometry jumps during entry');
    if (geometry.headerJump > 1 || geometry.headerTravel > 1) throw new Error('Header geometry jumps during entry');
  }
  await send('Browser.close');
} finally { socket?.close(); chrome.kill(); }
