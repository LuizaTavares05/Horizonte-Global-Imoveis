import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import { site } from '@/lib/site';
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
  metadataBase: new URL(site.url),
  icons: {
    icon: { url: '/brand/favicon-logo-circulo-vinho.svg?v=2', type: 'image/svg+xml', sizes: 'any' },
    shortcut: '/brand/favicon-logo-circulo-vinho.svg?v=2',
  },
  title: 'Horizonte Global | Seu novo horizonte começa aqui',
  description: site.description,
  alternates: { canonical: '/' },
  // This first milestone is a review version. Enable indexing at launch.
  robots: { index: false, follow: false },
  openGraph: { title: site.name, description: site.description, type: 'website', locale: 'pt_BR', url: '/', images: [{ url: '/images/equipe-horizonte-global.webp', width: 720, height: 1280, alt: 'Equipe da Horizonte Global' }] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR" className={`${displayFont.variable} ${bodyFont.variable}`}><body><Suspense fallback={null}><LeadAttribution /></Suspense><a className="skip-link" href="#conteudo">Pular para o conteúdo</a>{children}</body></html>;
}
