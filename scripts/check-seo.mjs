import assert from 'node:assert/strict';

// Read-only smoke test against a running build. Never submit contact or newsletter forms.
const base = new URL(process.env.QA_BASE_URL || 'http://localhost:3018');
const origin = new URL(process.env.QA_SITE_URL || 'https://horizonte-global-imoveis.vercel.app').origin;
const indexable = process.env.QA_INDEXABLE === 'true';
const paths = ['/', '/equipe', '/contato', '/novidades'];
const titles = new Set();
const descriptions = new Set();
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(match => [match[1], match[2]]));
const meta = (html, name) => [...html.matchAll(/<meta\b[^>]*>/g)].map(match => attrs(match[0])).find(tag => tag.name === name || tag.property === name)?.content;
const canonical = html => [...html.matchAll(/<link\b[^>]*>/g)].map(match => attrs(match[0])).find(tag => tag.rel === 'canonical')?.href;
const read = async path => {
  const response = await fetch(new URL(path, base), { redirect: 'manual', signal: AbortSignal.timeout(15000) });
  return { response, html: await response.text() };
};

for (const path of paths) {
  const { response, html } = await read(path);
  assert.equal(response.status, 200, `${path}: status`);
  const title = html.match(/<title>(.*?)<\/title>/s)?.[1];
  const description = meta(html, 'description');
  assert.ok(title && !titles.has(title), `${path}: título ausente ou duplicado`);
  assert.ok(description && !descriptions.has(description), `${path}: descrição ausente ou duplicada`);
  titles.add(title); descriptions.add(description);
  assert.equal(new URL(canonical(html)).href, new URL(path, origin).href, `${path}: canonical`);
  assert.equal(/noindex/.test(meta(html, 'robots') || ''), !indexable, `${path}: indexação`);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${path}: um H1 no HTML inicial`);
  assert.equal(new URL(meta(html, 'og:url')).href, new URL(path, origin).href);
  assert.equal(meta(html, 'og:title'), title);
  assert.equal(meta(html, 'og:description'), description);
  assert.equal(meta(html, 'twitter:description'), description);
  assert.match(html, /<html[^>]*lang="pt-BR"/);
  console.log(`OK ${path}: HTTP, metadata, canonical, H1 e robots`);
  if (path === '/') {
    assert.match(html, /Imobiliária em Itaipava e Petrópolis/);
    assert.match(html, /href="\/contato#conteudo"/);
    assert.match(html, /href="https:\/\/horizonteglobalnegocios.com.br"/);
    const scripts = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
    assert.equal(scripts.length, 1);
    const schema = JSON.parse(scripts[0][1]);
    assert.deepEqual(schema['@graph'].map(node => node['@type']), ['RealEstateAgent', 'WebSite']);
    assert.equal(schema['@graph'][0].url, origin);
    assert.ok(!html.includes('aggregateRating'));
    assert.match(html, /srcSet="[^\"]*equipe-horizonte-global/);
  }
}
for (const path of ['/previa-intro']) {
  const { response, html } = await read(path);
  assert.equal(response.status, 200);
  assert.match(meta(html, 'robots') || '', /noindex/);
}
const robots = await read('/robots.txt');
assert.equal(robots.response.status, 200);
assert.match(robots.html, /Allow: \//);
assert.equal(robots.html.includes(`Sitemap: ${origin}/sitemap.xml`), indexable);
const sitemap = await read('/sitemap.xml');
assert.equal(sitemap.response.status, 200);
assert.match(sitemap.response.headers.get('content-type') || '', /xml/);
const locations = [...sitemap.html.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
assert.deepEqual(locations.sort(), (indexable ? ['/', '/equipe', '/contato', '/novidades', '/pt-PT', '/pt-PT/equipa', '/pt-PT/contacto', '/pt-PT/novidades', '/en', '/en/team', '/en/contact', '/en/news'].map(path => new URL(path, origin).href) : []).sort());
assert.ok(!sitemap.html.includes('<lastmod>'));
for (const path of ['/busca', '/imoveis', '/anuncie']) {
  const { response } = await read(path);
  assert.equal(response.status, 307);
  assert.equal(response.headers.get('location'), `https://horizonteglobalnegocios.com.br${path === '/imoveis' ? '/busca' : path}`);
}
assert.equal((await read('/pagina-inexistente-seo-check')).response.status, 404);
console.log(`OK sitemap, robots, exclusões, redirecionamentos e 404. Modo: ${indexable ? 'indexável' : 'revisão'}.`);
