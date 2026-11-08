import { getMessages, setRequestLocale } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import type { Copy } from './copy';
import { locales, type Locale } from './routing';
import { pageMetadata } from '@/lib/seo';

export type LocaleProps = { params: Promise<{ locale: string }> };
export async function initLocale(params: LocaleProps['params']): Promise<Locale> {
  const { locale } = await params;
  if (!hasLocale(locales, locale)) notFound();
  setRequestLocale(locale);
  return locale;
}
export async function localeCopy(locale: Locale) { return await getMessages({ locale }) as unknown as Copy; }
export async function localizedMetadata(params: LocaleProps['params'], page: 'home' | 'contact' | 'news' | 'team' | 'preview', pathname: string) {
  const locale = await initLocale(params);
  const copy = await localeCopy(locale);
  const description = page === 'preview' ? copy.seo.homeDescription : copy.seo[`${page}Description`];
  return pageMetadata(copy.seo[`${page}Title`], description, pathname, locale, copy.seo.imageAlt);
}
