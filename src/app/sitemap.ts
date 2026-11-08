import type { MetadataRoute } from 'next';
import { publicPages, seo } from '@/lib/seo';
import { locales, localizedHref } from '@/i18n/routing';

export default function sitemap(): MetadataRoute.Sitemap {
  // No synthetic lastModified: there is no reliable content update timestamp yet.
  return seo.indexable ? publicPages.flatMap(path => locales.map(locale => ({ url: new URL(localizedHref(locale, path), seo.origin).href, alternates: { languages: Object.fromEntries(locales.map(language => [language, new URL(localizedHref(language, path), seo.origin).href])) } }))) : [];
}
