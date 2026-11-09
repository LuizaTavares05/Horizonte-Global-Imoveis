import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const base = process.env.QA_BASE_URL || 'http://127.0.0.1:3021';
const origin = process.env.QA_SITE_URL || 'https://horizonte-global-imoveis.vercel.app';
const locales = ['pt-BR', 'pt-PT', 'en'];
const routes = { 'pt-BR': ['/', '/contato', '/novidades', '/equipe'], 'pt-PT': ['/pt-PT', '/pt-PT/contacto', '/pt-PT/novidades', '/pt-PT/equipa'], en: ['/en', '/en/contact', '/en/news', '/en/team'] };
const copy = {};
function flatten(value, prefix = '') {
  return Object.entries(value).flatMap(([key, item]) => {
    const name = prefix ? `${prefix}.${key}` : key;
    if (typeof item === 'string') { assert.ok(item.trim(), name); return [name]; }
    assert.ok(item && typeof item === 'object' && !Array.isArray(item), name);
    return flatten(item, name);
  }).sort();
}
for (const locale of locales) copy[locale] = JSON.parse(await readFile(`messages/${locale}.json`, 'utf8'));
for (const locale of locales) assert.deepEqual(flatten(copy[locale]), flatten(copy['pt-BR']), `${locale}: chaves`);
console.log('OK JSONs com as mesmas chaves, sem valores vazios.');
if (process.argv.includes('--messages-only')) process.exit(0);
const tags = html => [...html.matchAll(/<(?:meta|link)\b[^>]*>/g)].map(match => Object.fromEntries([...match[0].matchAll(/([\w:-]+)="([^"]*)"/g)].map(attribute => [attribute[1].toLowerCase(), attribute[2]])));
const decode = text => text?.replace(/&#x([\da-f]+);/gi, (_, value) => String.fromCodePoint(parseInt(value, 16))).replace(/&#(\d+);/g, (_, value) => String.fromCodePoint(Number(value))).replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const meta = (html, name) => decode(tags(html).find(tag => tag.name === name || tag.property === name)?.content);
const get = async path => {
  const response = await fetch(base + path, { redirect: 'manual', signal: AbortSignal.timeout(15000) });
  return { response, html: await response.text() };
};
let indexable;
for (const locale of locales) {
  for (const [index, path] of routes[locale].entries()) {
    const { response, html } = await get(path);
    assert.equal(response.status, 200, path);
    assert.match(html, new RegExp(`<html[^>]*lang="${locale}"`));
    assert.equal((html.match(/<h1\b/g) || []).length, 1, path);
    const canonical = tags(html).find(tag => tag.rel === 'canonical')?.href;
    assert.equal(new URL(canonical).href, new URL(path, origin).href, path);
    const type = ['home', 'contact', 'news', 'team'][index];
    assert.equal(meta(html, 'description'), copy[locale].seo[`${type}Description`]);
    assert.equal(meta(html, 'og:locale'), { 'pt-BR': 'pt_BR', 'pt-PT': 'pt_PT', en: 'en_GB' }[locale]);
    assert.ok(html.includes(`href="/flags/${locale === 'pt-BR' ? 'br' : locale === 'pt-PT' ? 'pt' : 'gb'}.svg"`) || html.includes(`src="/flags/${locale === 'pt-BR' ? 'br' : locale === 'pt-PT' ? 'pt' : 'gb'}.svg"`));
    if (index < 3) {
      for (const language of locales) {
        assert.equal(new URL(tags(html).find(tag => tag.hreflang === language)?.href).href, new URL(routes[language][index], origin).href);
      }
      if (indexable === undefined) indexable = !/noindex/.test(meta(html, 'robots'));
      assert.equal(!/noindex/.test(meta(html, 'robots')), indexable);
    } else assert.match(meta(html, 'robots'), /noindex/);
    console.log(`OK ${path}: idioma, HTML, SEO e canonical.`);
  }
}
const { html: sitemap } = await get('/sitemap.xml');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]).sort();
assert.deepEqual(urls, indexable ? locales.flatMap(locale => routes[locale].slice(0, 3).map(path => new URL(path, origin).href)).sort() : []);
assert.equal((await get('/api/contact')).response.status, 405);
assert.equal((await get('/es/contact')).response.status, 404);
for (const [path, target] of [['/sobre', '/#sobre-nos'], ['/en/about', '/en#sobre-nos'], ['/pt-PT/sobre', '/pt-PT#sobre-nos']]) {
  const { response } = await get(path);
  assert.equal(response.status, 307, path);
  assert.equal(new URL(response.headers.get('location'), base).pathname + new URL(response.headers.get('location'), base).hash, target);
}
console.log('OK sitemap, API fora de i18n, idioma desconhecido e redirects. Nenhum POST realizado.');
