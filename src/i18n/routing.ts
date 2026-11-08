import { defineRouting } from 'next-intl/routing';
import paths from './paths.json';

export const locales = ['pt-BR', 'pt-PT', 'en'] as const;
export type Locale = typeof locales[number];
export const pathnames = paths;
export const routing = defineRouting({ locales, defaultLocale: 'pt-BR', localePrefix: 'as-needed', localeDetection: false, localeCookie: false, alternateLinks: false, pathnames });

export function localizedHref(locale: Locale, href: string) {
  if (!href.startsWith('/') || href.startsWith('//')) return href;
  const match = href.match(/^([^?#]*)(.*)$/)!;
  const internal = match[1] || '/';
  const entry = pathnames[internal as keyof typeof pathnames];
  const pathname = typeof entry === 'string' ? entry : entry?.[locale] ?? internal;
  return `${locale === 'pt-BR' ? '' : `/${locale}`}${pathname === '/' ? (locale === 'pt-BR' ? '/' : '') : pathname}${match[2]}`;
}

export function internalPathname(pathname: string) {
  const withoutLocale = pathname.replace(/^\/(pt-BR|pt-PT|en)(?=\/|$)/, '') || '/';
  for (const [internal, localized] of Object.entries(pathnames)) {
    if ((typeof localized === 'string' ? [localized] : Object.values(localized) as string[]).some(value => value === withoutLocale)) return internal;
  }
  return withoutLocale;
}
