import type { Metadata } from 'next';
import { site } from './site';
import { locales, localizedHref, type Locale } from '@/i18n/routing';

// One public origin for canonical, social metadata and sitemap (site.url, set by
// NEXT_PUBLIC_SITE_URL). The old SITE_URL variable is intentionally not read.
export const seo = {
  origin: site.url,
  indexable: process.env.NODE_ENV === 'production' && process.env.SEO_INDEXABLE === 'true',
};

export const publicPages = ['/', '/equipe', '/contato', '/novidades'] as const;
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
