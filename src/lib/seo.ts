import type { Metadata } from 'next';
import { site } from './site';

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

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title, description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: site.name, type: 'website', locale: 'pt_BR', images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
}
