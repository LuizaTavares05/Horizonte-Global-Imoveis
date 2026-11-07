import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const directory = path.resolve('.qa');
const baseUrl = process.env.QA_BASE_URL || 'http://localhost:3000';
await mkdir(directory, { recursive: true });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=9223', `--user-data-dir=${path.join(directory, 'chrome-profile')}`, 'about:blank',
], { windowsHide: true, stdio: 'ignore' });
let socket;
try {
  let targets;
  for (let attempt = 0; attempt < 40; attempt++) {
    try { targets = await (await fetch('http://127.0.0.1:9223/json')).json(); break; } catch { await new Promise(resolve => setTimeout(resolve, 250)); }
  }
  const target = targets?.find(item => item.type === 'page');
  if (!target) throw new Error('Chrome não iniciou a depuração.');
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map();
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.id) { const callbacks = pending.get(message.id); pending.delete(message.id); if (message.error) callbacks.reject(message.error); else callbacks.resolve(message.result); }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => { const current = ++id; pending.set(current, { resolve, reject }); socket.send(JSON.stringify({ id: current, method, params })); });
  const evaluate = async expression => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
  await send('Page.enable');
  const results = [];
  for (const [name, width, height] of [['desktop', 1440, 1000], ['tablet', 820, 1180], ['mobile', 390, 844], ['small-mobile', 320, 740]]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 700 });
    await send('Page.navigate', { url: baseUrl });
    await evaluate("new Promise(resolve => { const ready = () => Promise.all([document.fonts.ready, ...[...document.images].filter(img => { const r=img.getBoundingClientRect(); return r.top<innerHeight && r.bottom>0; }).map(img => img.decode().catch(() => {}))]).then(() => setTimeout(resolve, 700)); if (document.readyState === 'complete') ready(); else window.addEventListener('load', ready, {once:true}); })");
    const state = await evaluate(`({ title: document.title, headingCount: document.querySelectorAll('h1').length, overflow: document.documentElement.scrollWidth > innerWidth, imagesLoaded: [...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0;}).every(i => i.complete && i.naturalWidth > 0), width: innerWidth, heroHeight: document.querySelector('.hero').getBoundingClientRect().height })`);
    results.push({ name, ...state });
    const typography = await evaluate("({ display: getComputedStyle(document.querySelector('h1')).fontFamily, body: getComputedStyle(document.body).fontFamily, fontsReady: document.fonts.status === 'loaded', blurBackground: getComputedStyle(document.querySelector('.hero__edge-blur')).backgroundColor })");
    results.push({ name, typography });
    if (!typography.fontsReady || !typography.display.toLowerCase().includes('cormorant') || !typography.body.toLowerCase().includes('manrope') || typography.blurBackground !== 'rgba(0, 0, 0, 0)') throw new Error('Falha na tipografia ou transparência do blur.');
    const screenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    await writeFile(path.join(directory, `${name}.png`), Buffer.from(screenshot.data, 'base64'));
    if (name === 'desktop') {
      const link = await evaluate("(() => { const r = document.querySelector('.desktop-nav a').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()");
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...link });
      await evaluate('new Promise(r => setTimeout(r, 250))');
      const pill = await evaluate("(() => { const s = getComputedStyle(document.querySelector('.desktop-nav a')); return { radius: s.borderRadius, background: s.backgroundColor, underline: s.textDecorationLine, headerFilter: getComputedStyle(document.querySelector('header')).filter, logoFilter: getComputedStyle(document.querySelector('.brand img')).filter }; })()");
      results.push({ pill });
      if (parseFloat(pill.radius) < 32 || pill.background === 'rgba(0, 0, 0, 0)' || pill.underline !== 'none' || pill.headerFilter !== 'none' || pill.logoFilter !== 'none') throw new Error('Falha no hover em pílula ou filtro aplicado à marca.');
      const hoverImage = await send('Page.captureScreenshot', { format: 'png' });
      await writeFile(path.join(directory, 'desktop-hover.png'), Buffer.from(hoverImage.data, 'base64'));
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 0, y: 0 });
    }
    if (width === 390) {
      await evaluate("document.querySelector('.mobile-menu summary').click()");
      await evaluate('new Promise(r => setTimeout(r, 100))');
      const menuOpen = await evaluate("document.querySelector('.mobile-menu').open");
      const menuImage = await send('Page.captureScreenshot', { format: 'png' });
      await writeFile(path.join(directory, 'mobile-menu.png'), Buffer.from(menuImage.data, 'base64'));
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      const escaped = await evaluate("!document.querySelector('.mobile-menu').open && document.activeElement === document.querySelector('.mobile-menu summary')");
      await evaluate('window.scrollTo(0, 400); new Promise(r => setTimeout(r, 300))');
      const solidHeader = await evaluate("document.querySelector('header').classList.contains('header--solid')");
      results.push({ menuOpen, escaped, solidHeader });
      if (!menuOpen || !escaped || !solidHeader) throw new Error('Falha na interação da navegação mobile.');
    }
    if (state.overflow || !state.imagesLoaded || state.headingCount !== 1) throw new Error(`Falha em ${name}: ${JSON.stringify(state)}`);
  }
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  const reducedMotion = await evaluate("getComputedStyle(document.querySelector('.hero__actions')).animationName === 'none'");
  results.push({ reducedMotion });
  if (!reducedMotion) throw new Error('Movimento reduzido não respeitado.');
  await send('Emulation.setEmulatedMedia', { features: [] });
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: baseUrl });
  await evaluate("new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load',r,{once:true}))");
  await evaluate("document.getElementById('imoveis-destaque').scrollIntoView(); new Promise(r=>setTimeout(r,900))");
  const carouselBefore = await evaluate("document.querySelector('.property-track').scrollLeft");
  await evaluate("document.querySelector('[aria-label=\"Próximo imóvel\"]').click(); new Promise(r=>setTimeout(r,800))");
  const carouselAfter = await evaluate("document.querySelector('.property-track').scrollLeft");
  if (carouselAfter <= carouselBefore) {
    const diagnostics = await evaluate("(() => { const e=document.querySelector('.property-track'); const s=getComputedStyle(e);return {before: e.scrollLeft,width:e.clientWidth,scrollWidth:e.scrollWidth,columns:s.gridAutoColumns,display:s.display,buttonDisabled:document.querySelector('[aria-label=\"Próximo imóvel\"]').disabled,cardWidth:e.firstElementChild.getBoundingClientRect().width,ready:document.readyState};})()");
    const failureImage = await send('Page.captureScreenshot', { format: 'png' });
    await writeFile(path.join(directory, 'carousel-failure.png'), Buffer.from(failureImage.data, 'base64'));
    throw new Error(`Seta do carrossel não avançou: ${JSON.stringify({carouselBefore,carouselAfter,diagnostics})}`);
  }
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
  await evaluate("document.querySelector('.property-track').focus()");
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 });
  await evaluate('new Promise(r=>setTimeout(r,800))');
  const keyboardCarousel = await evaluate("document.querySelector('.property-track').scrollLeft");
  if (keyboardCarousel <= carouselAfter) throw new Error('Carrossel não respondeu ao teclado.');
  const carouselImage = await send('Page.captureScreenshot', { format: 'png' });
  await writeFile(path.join(directory, 'carousel-desktop.png'), Buffer.from(carouselImage.data, 'base64'));
  await evaluate("document.querySelector('[data-story-step=\"2\"]').scrollIntoView({block:'center'}); new Promise(r=>setTimeout(r,900))");
  const storyActive = await evaluate("document.querySelector('[data-story-step=\"2\"]').classList.contains('is-active')");
  if (!storyActive) throw new Error('Seção de scroll não ativou a última etapa.');
  const storyImage = await send('Page.captureScreenshot', { format: 'png' });
  await writeFile(path.join(directory, 'scroll-story.png'), Buffer.from(storyImage.data, 'base64'));
  results.push({ carouselBefore, carouselAfter, keyboardCarousel, storyActive });
  for (const [route, name] of [['/sobre', 'about'], ['/imoveis', 'catalog'], ['/imoveis/refugio-entre-montanhas', 'property-detail']]) {
    for (const width of [1440, 390, 320]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width < 700 });
      await send('Page.navigate', { url: `${baseUrl}${route}` });
      await evaluate("new Promise(r=> { const ready=()=>document.fonts.ready.then(()=>setTimeout(r,600)); document.readyState==='complete'?ready():addEventListener('load',ready,{once:true});})");
      const page = await evaluate("({path:location.pathname,headings:document.querySelectorAll('h1').length,overflow:document.documentElement.scrollWidth>innerWidth,demoNotice:!!document.querySelector('.demo-notice'),canonical:document.querySelector('link[rel=canonical]')?.href})");
      if (page.overflow || page.headings !== 1 || !page.demoNotice || !page.canonical?.endsWith(route)) throw new Error(`Falha em ${name}/${width}: ${JSON.stringify(page)}`);
      results.push({ route, width, ...page });
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      await writeFile(path.join(directory, `${name}-${width}.png`), Buffer.from(shot.data, 'base64'));
      if (route === '/imoveis' && width === 1440) {
        await evaluate("[...document.querySelectorAll('.filter-pills button')].find(b=>b.textContent==='Alugar').click()");
        const rentalCount = await evaluate("document.querySelectorAll('.property-grid .property-card').length");
        if (rentalCount !== 2) throw new Error(`Filtro de aluguel: ${rentalCount}`);
        await evaluate("const select=document.querySelector('.region-filter select'); select.value='Portugal'; select.dispatchEvent(new Event('change',{bubbles:true}));");
        const empty = await evaluate("!!document.querySelector('.empty-state')");
        if (!empty) throw new Error('Estado sem resultados não apareceu.');
        await evaluate("document.querySelector('.empty-state button').click()");
        const resetCount = await evaluate("document.querySelectorAll('.property-grid .property-card').length");
        if (resetCount !== 5) throw new Error('Limpar filtros falhou.');
        results.push({ rentalCount, empty, resetCount });
      }
    }
  }
  console.log(JSON.stringify(results, null, 2));
  await writeFile(path.join(directory, 'results.json'), JSON.stringify(results, null, 2));
  await send('Browser.close');
} finally {
  socket?.close();
  chrome.kill();
}
