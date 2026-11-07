import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import sharp from 'sharp';

const baseline = process.argv.includes('--baseline');
const baseUrl = process.env.QA_BASE_URL || 'http://127.0.0.1:3015';
const root = path.resolve('.qa/internal-themes');
const output = path.join(root, baseline ? 'before' : 'after');
await mkdir(output, { recursive: true });
const chrome = process.env.QA_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=9231', `--user-data-dir=${path.join(root, 'profile')}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let socket;
const results = { mode: baseline ? 'baseline' : 'verify', home: [], internal: [], exceptions: [] };
try {
  let targets;
  for (let attempt = 0; attempt < 60; attempt++) {
    try { targets = await (await fetch('http://127.0.0.1:9231/json')).json(); break; }
    catch { await new Promise(resolve => setTimeout(resolve, 250)); }
  }
  if (!targets) throw new Error('Chrome indisponível.');
  socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map();
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') results.exceptions.push(message.params.exceptionDetails.text);
    if (message.id) { const callback = pending.get(message.id); pending.delete(message.id); message.error ? callback.reject(message.error) : callback.resolve(message.result); }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => { const current = ++id; pending.set(current, { resolve, reject }); socket.send(JSON.stringify({ id: current, method, params })); });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  };
  const wait = async expression => {
    const deadline = Date.now() + 45000;
    while (Date.now() < deadline) { try { if (await evaluate(expression)) return; } catch { /* Navigation replaces the execution context. */ } await new Promise(resolve => setTimeout(resolve, 100)); }
    throw new Error(`Tempo esgotado: ${expression}`);
  };
  const viewport = width => send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width < 700 });
  const navigate = async route => {
    await send('Page.navigate', { url: `${baseUrl}${route}` });
    await wait(`location.pathname === ${JSON.stringify(route.split('?')[0])} && document.readyState === 'complete' && !!document.querySelector('main')`);
    await evaluate("document.fonts.ready.then(()=>Promise.all([...document.images].filter(i=>i.loading!=='lazy').map(i=>i.decode().catch(()=>{}))))");
    await evaluate("(()=>{const s=document.createElement('style');s.textContent='nextjs-portal{display:none!important}';document.head.append(s);})()");
  };
  const capture = async name => {
    await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    const png = Buffer.from(shot.data, 'base64');
    await writeFile(path.join(output, `${name}.png`), png);
    return createHash('sha256').update(await sharp(png).raw().toBuffer()).digest('hex');
  };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "try{sessionStorage.setItem('serra_intro_seen','1')}catch{}" });
  const previous = baseline ? null : JSON.parse(await readFile(path.join(root, 'before/results.json'), 'utf8'));
  for (const width of [1440, 820, 390]) {
    await viewport(width); await navigate('/');
    await wait("document.querySelector('.home-experience')?.dataset.introPhase==='complete' && document.querySelector('.home-experience')?.dataset.introReady==='true'");
    for (const [state, target] of [['top', null], ['light', '.sales-highlights'], ['footer', '.contact-cta']]) {
      await evaluate(target ? `(()=>{const e=document.querySelector(${JSON.stringify(target)});window.scrollTo({top:e.getBoundingClientRect().top+scrollY-innerHeight*.55+80,behavior:'instant'});})()` : "window.scrollTo({top:0,behavior:'instant'})");
      await wait(`document.querySelector('.home-theme').dataset.theme==='${state === 'light' ? 'light' : 'dark'}'`);
      const snapshot = await evaluate("(()=>{const h=document.querySelector('header.header');return {scrollY,headerSurface:h.dataset.surface,body:getComputedStyle(document.body).backgroundColor,canvas:getComputedStyle(document.querySelector('.home-experience')).backgroundColor,height:document.documentElement.scrollHeight,overflow:document.documentElement.scrollWidth>innerWidth,internal:!!document.querySelector('.internal-theme')};})()");
      const name = `home-${state}-${width}`;
      const hash = await capture(name);
      const record = { width, state, hash, ...snapshot };
      if (previous) {
        const expected = previous.home.find(item => item.width === width && item.state === state);
        let contentIdentical = expected.hash === hash;
        if (!contentIdentical) {
          // Chromium's fading native overlay scrollbar can differ between
          // captures. Accept only a difference confined to its last 4 px;
          // keep the original screenshots and hashes as evidence.
          const [before, after] = await Promise.all(['before', 'after'].map(folder => sharp(path.join(root, folder, `${name}.png`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true })));
          let scrollbarOnly = before.info.width === after.info.width && before.info.height === after.info.height;
          let differentPixels = 0;
          for (let offset = 0; scrollbarOnly && offset < before.data.length; offset += 4) {
            let delta = 0;
            for (let channel = 0; channel < 3; channel++) delta = Math.max(delta, Math.abs(before.data[offset + channel] - after.data[offset + channel]));
            if (delta) { differentPixels++; if ((offset / 4) % width < width - 4) scrollbarOnly = false; }
          }
          record.nativeScrollbarOnly = scrollbarOnly;
          record.differentPixels = differentPixels;
          contentIdentical = scrollbarOnly;
        }
        record.identical = contentIdentical && expected.height === snapshot.height && expected.scrollY === snapshot.scrollY;
        if (!record.identical) { results.home.push(record); throw new Error(`Homepage mudou em ${name}.`); }
      }
      if (snapshot.internal || snapshot.overflow) throw new Error(`Escopo/overflow da home: ${name}.`);
      results.home.push(record);
    }
  }

  if (!baseline) {
    for (const width of [1440, 820, 390, 320]) {
      await viewport(width);
      for (const route of ['/sobre', '/imoveis']) {
        await navigate(route);
        await wait("!!document.querySelector('.internal-theme')");
        const snapshot = await evaluate("(()=>{const r=document.querySelector('.internal-theme'),h=document.querySelector('header.header'),mount=document.querySelector('.mountain-landscape');return{theme:r.dataset.internalTheme,header:getComputedStyle(h).backgroundColor,headerSurface:h.dataset.surface,text:getComputedStyle(document.querySelector('h1')).color,overflow:document.documentElement.scrollWidth>innerWidth,homeThemeAttribute:document.documentElement.hasAttribute('data-home-theme'),mountainPaths:mount?.querySelectorAll('path').length,decorative:mount?.getAttribute('aria-hidden')==='true',pointerEvents:mount&&getComputedStyle(mount).pointerEvents,title:document.title,canonical:document.querySelector('link[rel=canonical]')?.href};})()");
        if (snapshot.overflow || snapshot.homeThemeAttribute || snapshot.mountainPaths !== 3 || !snapshot.decorative || snapshot.pointerEvents !== 'none') throw new Error(`Falha em ${route}/${width}: ${JSON.stringify(snapshot)}`);
        if (route === '/sobre' && (snapshot.theme !== 'light' || snapshot.header !== 'rgb(249, 235, 218)' || snapshot.text !== 'rgb(60, 0, 9)')) throw new Error(`Contexto claro incorreto: ${JSON.stringify(snapshot)}`);
        if (route === '/imoveis' && (snapshot.theme !== 'dark' || snapshot.header !== 'rgb(249, 235, 218)' || snapshot.text !== 'rgb(249, 235, 218)')) throw new Error(`Contexto escuro incorreto: ${JSON.stringify(snapshot)}`);
        snapshot.contrast = await evaluate(`(()=>{
          const root=document.querySelector('.internal-theme'),tokens=getComputedStyle(root),canvas=document.createElement('canvas');canvas.width=canvas.height=1;const ctx=canvas.getContext('2d');
          const rgb=color=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data].slice(0,3)};
          const luminance=color=>rgb(color).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
          const ratio=(a,b)=>{a=luminance(a);b=luminance(b);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
          const token=name=>tokens.getPropertyValue(name).trim(),color=selector=>getComputedStyle(document.querySelector(selector)).color;
          const backgrounds=root.dataset.internalTheme==='light'?['#F9EBDA','#F0D095']:['#3C0009','#4B1018'];
          const pairs=[['title',color('h1'),backgrounds],['secondary',token('--text-secondary'),backgrounds],['labels',token('--label-color'),backgrounds],['header',color('header.header'),[token('--header-background')]]];
          if(document.querySelector('#search-region'))pairs.push(['input',color('#search-region'),[getComputedStyle(document.querySelector('#search-region')).backgroundColor]]);
          if(root.dataset.internalTheme==='dark')pairs.push(['button','#3C0009',['#F0D095','#DEB67A','#CCA260']]);
          else pairs.push(['button','#F9EBDA',['#3C0009']]);
          return pairs.map(([name,fg,bgs])=>({name,minimumRatio:Math.floor(Math.min(...bgs.map(bg=>ratio(fg,bg)))*100)/100}));
        })()`);
        if (snapshot.contrast.some(pair => pair.minimumRatio < 4.5)) throw new Error(`Contraste insuficiente em ${route}: ${JSON.stringify(snapshot.contrast)}`);
        if (width >= 820) {
          if (await evaluate("getComputedStyle(document.querySelector('.brand__logo--light')).opacity!=='1'")) throw new Error('Logo incorreta.');
        }
        if (width <= 820) {
          await evaluate("document.querySelector('.mobile-menu summary').click()");
          await wait("document.querySelector('.mobile-menu').open");
          await capture(`${route.slice(1)}-menu-${width}`);
          await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
          await wait("!document.querySelector('.mobile-menu').open");
        }
        if (route === '/imoveis') {
          await evaluate("document.querySelector('.search-filters').scrollIntoView({block:'center',behavior:'instant'})");
          await capture(`imoveis-filter-${width}`);
          await evaluate("document.querySelector('#search-query').focus()");
          await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
          const focus = await evaluate("({id:document.activeElement.id,outline:getComputedStyle(document.activeElement).outlineStyle})");
          if (focus.id !== 'search-region' || focus.outline === 'none') throw new Error(`Foco inválido: ${JSON.stringify(focus)}`);
          await evaluate("document.querySelector('.search-filters__purposes button:nth-child(2)').click()");
          await wait("document.querySelector('.search-filters__purposes button:nth-child(2)').getAttribute('aria-pressed')==='true'");
          await evaluate("document.querySelector('.search-filters').requestSubmit()");
          await wait("document.querySelectorAll('.search-results .property-card').length===3");
          await evaluate("document.querySelector('.search-filters__clear').click()");
          await wait("document.querySelectorAll('.search-results .property-card').length===5");
          snapshot.searchAndReset = true;
        } else {
          await evaluate("document.querySelector('.about-history summary').click()");
          if (!await evaluate("document.querySelector('.about-history').open")) throw new Error('História não abriu.');
          await evaluate("document.querySelector('.about-history summary').click()");
        }
        await evaluate("window.scrollTo({top:0,behavior:'instant'})");
        await capture(`${route.slice(1)}-${width}`);
        results.internal.push({ width, route, ...snapshot });
      }
    }
    await viewport(1440); await navigate('/imoveis?finalidade=aluguel');
    await wait("document.querySelectorAll('.search-results .property-card').length===2");
    await evaluate("document.querySelector('header .desktop-nav a[href=\"/sobre\"]').click()");
    await wait("location.pathname==='/sobre' && document.querySelector('.internal-theme')?.dataset.internalTheme==='light'");
    await evaluate("document.querySelector('header .brand').click()");
    await wait("location.pathname==='/' && !!document.querySelector('.home-theme') && !document.querySelector('.internal-theme')");
    results.routeIsolation = true;
    await send('Emulation.setScriptExecutionDisabled', { value: true });
    for (const route of ['/sobre', '/imoveis']) {
      await navigate(route);
      if (!await evaluate("!!document.querySelector('.internal-theme h1') && getComputedStyle(document.querySelector('.internal-theme')).visibility==='visible'")) throw new Error(`HTML sem JavaScript indisponível em ${route}.`);
    }
    await send('Emulation.setScriptExecutionDisabled', { value: false });
    results.noJavaScriptContent = true;
  }
  if (results.exceptions.length) throw new Error(`Exceções: ${JSON.stringify(results.exceptions)}`);
  console.log(JSON.stringify({ mode: results.mode, homeStates: results.home.length, internalStates: results.internal.length, routeIsolation: results.routeIsolation, exceptions: results.exceptions.length }));
  await send('Browser.close');
} finally {
  await writeFile(path.join(output, 'results.json'), JSON.stringify(results, null, 2));
  socket?.close(); browser.kill();
}
