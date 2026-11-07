import type { Metadata } from 'next';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import { site } from '@/lib/site';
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
  title: 'Horizonte Global Imóveis | Seu novo horizonte começa aqui',
  description: site.description,
  alternates: { canonical: '/' },
  // This first milestone is a review version. Enable indexing at launch.
  robots: { index: false, follow: false },
  openGraph: { title: site.name, description: site.description, type: 'website', locale: 'pt_BR', url: '/', images: [{ url: '/images/casa-serra-1672.webp', width: 1672, height: 941, alt: 'Casa na serra — Horizonte Global Imóveis' }] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR" className={`${displayFont.variable} ${bodyFont.variable}`}><body><a className="skip-link" href="#conteudo">Pular para o conteúdo</a>{children}</body></html>;
}
