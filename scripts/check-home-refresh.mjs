import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const output = path.resolve('.qa/home-refresh');
await mkdir(output, { recursive: true });
const browser = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=9227', `--user-data-dir=${path.join(output, 'profile')}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let socket;
try {
  let targets;
  for (let i = 0; i < 40; i++) { try { targets = await (await fetch('http://127.0.0.1:9227/json')).json(); break; } catch { await new Promise(r => setTimeout(r, 250)); } }
  socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0; const pending = new Map();
  socket.onmessage = event => { const message = JSON.parse(event.data); if (message.id) { const p = pending.get(message.id); pending.delete(message.id); message.error ? p.reject(message.error) : p.resolve(message.result); } };
  const send = (method, params = {}) => new Promise((resolve, reject) => { const current = ++id; pending.set(current, { resolve, reject }); socket.send(JSON.stringify({ id: current, method, params })); });
  const evaluate = async expression => { const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails)); return result.result.value; };
  const wait = async expression => { const deadline = Date.now() + 10000; while (Date.now() < deadline) { try { if (await evaluate(expression)) return; } catch {} await new Promise(r => setTimeout(r, 100)); } throw new Error(`Tempo esgotado: ${expression}`); };
  const capture = async name => { const image = await send('Page.captureScreenshot', { format: 'png' }); await writeFile(path.join(output, `${name}.png`), Buffer.from(image.data, 'base64')); };
  const navigate = async route => { await send('Page.navigate', { url: `http://localhost:3001${route}` }); await wait("document.readyState==='complete' && !!document.querySelector('main')"); await evaluate('document.fonts.ready.then(()=>true)'); };
  await send('Page.enable');
  if (process.argv.includes('--theme')) {
    const results = [];
    const settle = () => evaluate('new Promise(r=>setTimeout(r,700))');
    const scrollTrigger = (selector, offset) => evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});window.scrollTo({top:e.getBoundingClientRect().top+scrollY-innerHeight*.55+${offset},behavior:'instant'});})()`);
    const themeState = () => evaluate("(()=>{const r=document.querySelector('.home-theme');const h=document.querySelector('header.header');return{theme:r.dataset.theme,header:h.dataset.surface,body:getComputedStyle(document.body).backgroundColor,canvas:getComputedStyle(document.querySelector('.home-experience')).backgroundColor,heading:getComputedStyle(document.querySelector('.sales-highlights h2')).color,previousSection:getComputedStyle(document.querySelector('#imoveis-destaque')).backgroundColor,nextSection:getComputedStyle(document.querySelector('#proximo-horizonte')).backgroundColor,logoWidth:document.querySelector('.brand').getBoundingClientRect().width,overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth};})()");
    for (const width of [1920, 1440, 1280, 1100, 820, 390, 320]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width < 700 });
      await navigate('/');
      await evaluate("sessionStorage.setItem('serra_intro_seen','1')");
      await send('Page.reload');
      await wait("document.querySelector('.home-experience')?.dataset.introPhase==='complete' && document.querySelector('.home-experience')?.dataset.introReady==='true'");
      await scrollTrigger('.sales-highlights', -80);
      await wait("document.querySelector('.home-theme').dataset.theme==='dark'");
      await scrollTrigger('.sales-highlights', 80);
      await wait("document.querySelector('.home-theme').dataset.theme==='light' && document.querySelector('header.header').dataset.surface==='light'");
      await settle();
      const light = await themeState();
      const expectedLogo = width <= 700 ? 176 : width <= 900 ? 200 : 224;
      if (light.canvas !== 'rgb(222, 182, 122)' || light.body !== light.canvas || light.heading !== 'rgb(60, 0, 9)' || light.previousSection !== 'rgba(0, 0, 0, 0)' || light.nextSection !== 'rgba(0, 0, 0, 0)' || light.logoWidth !== expectedLogo || light.overflow) throw new Error(`Tema global inválido: ${JSON.stringify(light)}`);
      if ([1440, 390].includes(width)) await capture(`global-light-${width}`);
      await scrollTrigger('#proximo-horizonte', 80);
      await wait("document.querySelector('.home-theme').dataset.theme==='light' && document.querySelector('header.header').dataset.surface==='light'");
      await scrollTrigger('.contact-cta', 80);
      await wait("document.querySelector('.home-theme').dataset.theme==='dark' && document.querySelector('header.header').dataset.surface==='dark'");
      await settle();
      const dark = await themeState();
      if (dark.canvas !== 'rgb(60, 0, 9)' || dark.body !== dark.canvas || dark.overflow) throw new Error(`Retorno ao vinho inválido: ${JSON.stringify(dark)}`);
      if (width === 1440) await capture('global-dark-return');
      await scrollTrigger('.contact-cta', -80);
      await wait("document.querySelector('.home-theme').dataset.theme==='light'");
      await scrollTrigger('.sales-highlights', -80);
      await wait("document.querySelector('.home-theme').dataset.theme==='dark'");
      results.push({ width, light, dark, reverseScroll: true });
    }
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
    await navigate('/');
    await wait("document.querySelector('.home-experience')?.dataset.introPhase==='complete'");
    await scrollTrigger('.sales-highlights', 80);
    await wait("document.querySelector('.home-theme').dataset.theme==='light'");
    await evaluate("document.querySelector('header .desktop-nav a[href=\"/sobre\"]').click()");
    await wait("location.pathname==='/sobre' && !document.querySelector('.home-theme')");
    if (await evaluate("document.documentElement.hasAttribute('data-home-theme')")) throw new Error('O tema global não foi limpo ao sair da home.');
    results.push({ routeCleanup: true });
    await writeFile(path.join(output, 'global-theme-results.json'), JSON.stringify(results, null, 2));
    console.log(JSON.stringify(results, null, 2));
    await send('Browser.close');
  } else if (process.argv.includes('--visual-only')) {
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
    await navigate('/');
    await evaluate("sessionStorage.setItem('serra_intro_seen','1')");
    await send('Page.reload');
    await wait("document.querySelector('.home-experience')?.dataset.introReady==='true'");
    await evaluate("document.querySelector('.sales-highlights').scrollIntoView({block:'start',behavior:'instant'})");
    await wait("document.querySelector('.sales-highlights').dataset.colorStage==='ready' || !document.querySelector('.sales-highlights').dataset.colorStage");
    await evaluate('new Promise(r=>setTimeout(r,1000))');
    console.log(await evaluate("(()=>{let e=document.querySelector('.sales-highlights__content');const parents=[];while(e){parents.push({class:e.className,opacity:getComputedStyle(e).opacity,color:getComputedStyle(e).color});e=e.parentElement;}return parents;})()"));
    await capture('highlights-settled-1440');
    await evaluate("document.querySelector('footer').scrollIntoView({block:'start',behavior:'instant'});new Promise(r=>setTimeout(r,700))");
    await capture('footer-settled-1440');
    await send('Browser.close');
    process.exitCode = 0;
  } else {
  const results = [];
  for (const width of [1920, 1440, 1280, 1100, 820, 390, 320]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width < 700 });
    await navigate('/');
    await evaluate("sessionStorage.setItem('serra_intro_seen','1')");
    await send('Page.reload');
    await wait("document.querySelector('.home-experience')?.dataset.introPhase==='complete' && document.querySelector('.home-experience')?.dataset.introReady==='true'");
    const overflow = await evaluate("({scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth})");
    if (overflow.scrollWidth > overflow.clientWidth) throw new Error(`Overflow em ${width}: ${JSON.stringify(overflow)}`);
    const opportunities = await evaluate("document.querySelector('#imoveis-destaque .eyebrow').textContent");
    if (opportunities !== 'Oportunidades de hoje') throw new Error('Título do carrossel incorreto.');
    await evaluate("document.querySelector('.sales-highlights').scrollIntoView({block:'start',behavior:'instant'})");
    await wait("getComputedStyle(document.querySelector('.sales-highlights')).backgroundColor==='rgb(240, 208, 149)' && getComputedStyle(document.querySelector('.sales-highlights__content')).opacity==='1'");
    const colors = await evaluate("({background:getComputedStyle(document.querySelector('.sales-highlights')).backgroundColor,text:getComputedStyle(document.querySelector('.sales-highlights h2')).color,cards:document.querySelectorAll('.highlight-grid .property-card').length})");
    if (colors.text !== 'rgb(60, 0, 9)' || colors.cards !== 4) throw new Error(`Destaques incorretos: ${JSON.stringify(colors)}`);
    if ([1440, 390].includes(width)) await capture(`highlights-${width}`);
    await evaluate("document.querySelector('footer').scrollIntoView({block:'start',behavior:'instant'})");
    const footer = await evaluate("(()=>{const f=document.querySelector('footer');return{creci:f.textContent.includes('CRECI: 12615'),address:f.textContent.includes('Estrada do Contorno'),description:f.textContent.includes('intermediação de compra, venda'),support:f.querySelectorAll('nav[aria-label=\"Suporte ao cliente\"] a').length,overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth};})()");
    if (!footer.creci || !footer.address || !footer.description || footer.support !== 3 || footer.overflow) throw new Error(`Rodapé inválido: ${JSON.stringify(footer)}`);
    if ([1440, 390].includes(width)) await capture(`footer-${width}`);
    results.push({ width, overflow, opportunities, colors, footer });
  }
  for (const width of [1440, 390, 320]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width < 700 });
    await navigate('/sobre');
    await wait("document.querySelector('.about-team img')?.complete");
    const about = await evaluate("({heading:document.querySelector('h1').textContent,originalCopy:document.querySelector('main').textContent.includes('Nascemos com a missão'),team:document.querySelector('.about-team img').naturalWidth,overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth})");
    if (about.heading !== 'Quem nós somos' || !about.originalCopy || about.team !== 720 || about.overflow) throw new Error(`Sobre inválido: ${JSON.stringify(about)}`);
    if (width !== 320) await capture(`about-${width}`);
    results.push({ width, about });
  }
  for (const [purpose, count] of [['venda', 3], ['aluguel', 2]]) {
    await navigate(`/imoveis?finalidade=${purpose}`);
    await wait(`document.querySelectorAll('.property-grid .property-card').length===${count}`);
    results.push({ purpose, count });
  }
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await navigate('/');
  await evaluate("sessionStorage.removeItem('serra_intro_seen')");
  await send('Page.reload');
  await wait("document.querySelector('.home-experience')?.dataset.introReady==='true' && !document.querySelector('.home-intro-entry .button').disabled");
  const fonts = await evaluate("({status:document.fonts.status,display:getComputedStyle(document.querySelector('.home-intro-entry h2')).fontFamily,body:getComputedStyle(document.body).fontFamily})");
  if (fonts.status !== 'loaded') throw new Error('Entrada liberada antes das fontes.');
  results.push({ fonts });
  await capture('intro-fonts-ready');
  await writeFile(path.join(output, 'results.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
  await send('Browser.close');
  }
} finally { socket?.close(); browser.kill(); }
