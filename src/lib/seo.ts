import type { Metadata } from 'next';
import { site } from './site';
import { locales, localizedHref, type Locale } from '@/i18n/routing';

// Server-only configuration: never infer a canonical from an untrusted Host header.
const configuredUrl = process.env.SITE_URL?.trim();
function resolveOrigin() {
  if (!configuredUrl) return site.url;
  const url = new URL(configuredUrl);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('SITE_URL deve ser a origem HTTPS definitiva da landing, sem caminho, parâmetros ou credenciais.');
  }
  return url.origin;
}

export const seo = {
  origin: resolveOrigin(),
  indexable: process.env.NODE_ENV === 'production' && process.env.SEO_INDEXABLE === 'true' && Boolean(configuredUrl),
};

export const publicPages = ['/', '/contato', '/novidades'] as const;
const image = { url: '/images/casa-serra-1672.webp', width: 1672, height: 941, alt: 'Casa na serra — Horizonte Global Imóveis' };
const openGraphLocales = { 'pt-BR': 'pt_BR', 'pt-PT': 'pt_PT', en: 'en_GB' } as const;

export function pageMetadata(title: string, description: string, path: string, locale: Locale = 'pt-BR', imageAlt = image.alt): Metadata {
  const url = localizedHref(locale, path);
  return {
    title, description,
    alternates: { canonical: url, ...(publicPages.includes(path as typeof publicPages[number]) ? { languages: { ...Object.fromEntries(locales.map(language => [language, new URL(localizedHref(language, path), seo.origin).href])), 'x-default': new URL(path, seo.origin).href } } : {}) },
    openGraph: { title, description, url, siteName: site.name, type: 'website', locale: openGraphLocales[locale], alternateLocale: locales.filter(language => language !== locale).map(language => openGraphLocales[language]), images: [{ ...image, alt: imageAlt }] },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
}
