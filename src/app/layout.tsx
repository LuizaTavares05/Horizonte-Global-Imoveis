import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import { site } from '@/lib/site';
import { pageMetadata, seo } from '@/lib/seo';
import { LeadAttribution } from '@/components/analytics/lead-attribution';
import '@/styles/globals.css';

const displayFont = Cormorant_Garamond({
  subsets: ['latin'], weight: ['400', '500'], display: 'swap', preload: true, adjustFontFallback: true,
  variable: '--font-cormorant',
});
const bodyFont = Manrope({
  subsets: ['latin'], display: 'swap', preload: true, adjustFontFallback: true, variable: '--font-manrope',
});

export const metadata: Metadata = {
  ...pageMetadata('Imobiliária em Petrópolis e Itaipava | Horizonte Global', site.description, '/'),
  metadataBase: new URL(seo.origin),
  icons: {
    icon: { url: '/brand/favicon-logo-circulo-vinho.svg?v=2', type: 'image/svg+xml', sizes: 'any' },
    shortcut: '/brand/favicon-logo-circulo-vinho.svg?v=2',
  },
  robots: { index: seo.indexable, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR" className={`${displayFont.variable} ${bodyFont.variable}`}><body><Suspense fallback={null}><LeadAttribution /></Suspense><a className="skip-link" href="#conteudo">Pular para o conteúdo</a>{children}</body></html>;
}
