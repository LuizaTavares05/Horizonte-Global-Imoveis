import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const directory = path.resolve('.qa/audio-browser');
await mkdir(directory, { recursive: true });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=9225', `--user-data-dir=${directory}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let socket;
try {
  let targets;
  for (let i=0;i<40;i++) { try { targets=await(await fetch('http://127.0.0.1:9225/json')).json();break;} catch {await new Promise(r=>setTimeout(r,250));} }
  socket = new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  let id=0;const pending=new Map();
  socket.onmessage=event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}};
  const send=(method,params={})=>new Promise((resolve,reject)=>{const current=++id;pending.set(current,{resolve,reject});socket.send(JSON.stringify({id:current,method,params}));});
  const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
  const state=()=>evaluate("(()=>{const a=document.querySelector('.hero-sound audio');const h=document.querySelector('.hero');const i=h.querySelector('picture img');const r=h.getBoundingClientRect();return {paused:a.paused,time:a.currentTime,ready:a.readyState,error:a.error?.message,volume:a.volume,muted:a.muted,loop:a.loop,label:document.querySelector('.hero-sound button').textContent,scrollY,top:r.top,bottom:r.bottom,width:r.width,clientWidth:document.documentElement.clientWidth,viewport:visualViewport?.height,innerHeight,photoReady:i.complete&&i.naturalWidth>0,visibility:document.visibilityState};})()");
  const click=async()=>{const r=await evaluate("(()=>{const r=document.querySelector('.hero-sound button').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()");await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...r});await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...r});};
  await send('Page.enable');
  if (process.argv.includes('--analyze')) {
    await send('Page.navigate',{url:'http://localhost:3000/'});
    await new Promise(r=>setTimeout(r,1500));
    console.log('audio-signal',await evaluate("(async()=>{const response=await fetch('/audio/forest-birds.mp3');const context=new OfflineAudioContext(1,1,44100);const buffer=await context.decodeAudioData(await response.arrayBuffer());const samples=buffer.getChannelData(0);let peak=0,sum=0,firstPeak=0;for(let i=0;i<samples.length;i++){const sample=Math.abs(samples[i]);peak=Math.max(peak,sample);sum+=sample*sample;if(i<buffer.sampleRate*5)firstPeak=Math.max(firstPeak,sample);}return {duration:buffer.duration,channels:buffer.numberOfChannels,peak,rms:Math.sqrt(sum/samples.length),firstFiveSecondsPeak:firstPeak};})()"));
  }
  for(const width of (process.argv.includes('--analyze') ? [] : [1440,390])) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<700});
    await send('Page.navigate',{url:'http://localhost:3000/'});
    await new Promise(r=>setTimeout(r,3000));
    console.log('initial',width,await state());
    if (process.argv.includes('--slightly-scrolled')) {
      await evaluate("window.scrollTo({top:10,behavior:'instant'})");
      await new Promise(r=>setTimeout(r,100));
      console.log('activation-from-scroll',width,await state());
    }
    await click();await new Promise(r=>setTimeout(r,2500));
    const started=await state();console.log('after-click',width,started);
    await evaluate("window.scrollTo({top:10,behavior:'instant'})");await new Promise(r=>setTimeout(r,200));
    const scrolled=await state();console.log('scrolled',width,scrolled);
    await evaluate("window.scrollTo({top:0,behavior:'instant'})");await new Promise(r=>setTimeout(r,1200));
    const returned=await state();console.log('returned',width,returned);
    await click();await new Promise(r=>setTimeout(r,100));
    const stopped=await state();console.log('manual-stop',width,stopped);
    if(started.paused||started.time===0||!scrolled.paused||returned.paused||!stopped.paused)process.exitCode=1;
  }
  await send('Browser.close');
} finally {socket?.close();chrome.kill();}
