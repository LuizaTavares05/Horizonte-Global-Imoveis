import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import paths from './src/i18n/paths.json';

const locales = ['pt-BR', 'pt-PT', 'en'] as const;
const segment = (path: string) => path.replace('[slug]', ':slug');
const publicPath = (locale: string, path: string) => (locale === 'pt-BR' ? '' : '/' + locale) + (path === '/' && locale !== 'pt-BR' ? '' : path);
const config: NextConfig = {
  poweredByHeader: false,
  async rewrites() {
    // Explicit rewrites keep public URLs deterministic and avoid locale/cookie redirects.
    return { beforeFiles: locales.flatMap(locale => Object.entries(paths).flatMap(([internal, names]) => {
      const name = typeof names === 'string' ? names : names[locale];
      const source = segment(publicPath(locale, name));
      const destination = segment('/' + locale + (internal === '/' ? '' : internal));
      return source === destination ? [] : [{ source, destination }];
    })) };
  },
  async redirects() {
    return [
      { source: '/pt-BR/:path*', destination: '/:path*', permanent: true },
      ...locales.filter(locale => locale !== 'pt-BR').flatMap(locale => Object.entries(paths).flatMap(([internal, names]) => {
        const name = typeof names === 'string' ? names : names[locale];
        return name === internal ? [] : [{ source: segment('/' + locale + internal), destination: segment(publicPath(locale, name)), permanent: true }];
      })),
    ];
  },
};
export default createNextIntlPlugin('./src/i18n/request.ts')(config);
