import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import { seo } from '@/lib/seo';
import { NextIntlClientProvider } from 'next-intl';
import { locales } from '@/i18n/routing';
import { initLocale, localeCopy, type LocaleProps } from '@/i18n/server';
import { LeadAttribution } from '@/components/analytics/lead-attribution';
import { WhatsAppFloat } from '@/components/ui/whatsapp-float';
import '@/styles/globals.css';

const displayFont = Cormorant_Garamond({
  subsets: ['latin'], weight: ['400', '500'], display: 'swap', preload: true, adjustFontFallback: true,
  variable: '--font-cormorant',
});
const bodyFont = Manrope({
  subsets: ['latin'], display: 'swap', preload: true, adjustFontFallback: true, variable: '--font-manrope',
});

export const metadata: Metadata = {
  metadataBase: new URL(seo.origin),
  icons: {
    icon: { url: '/brand/favicon-logo-circulo-vinho.svg?v=2', type: 'image/svg+xml', sizes: 'any' },
    shortcut: '/brand/favicon-logo-circulo-vinho.svg?v=2',
  },
  robots: { index: seo.indexable, follow: true },
};

export function generateStaticParams() { return locales.map(locale => ({ locale })); }

export default async function RootLayout({ children, params }: Readonly<{ children: React.ReactNode }> & LocaleProps) {
  const locale = await initLocale(params);
  const messages = await localeCopy(locale);
  return <html lang={locale} className={`${displayFont.variable} ${bodyFont.variable}`}><body><NextIntlClientProvider locale={locale} messages={messages} timeZone="America/Sao_Paulo"><Suspense fallback={null}><LeadAttribution /></Suspense><a className="skip-link" href="#conteudo">{messages.common.skip}</a>{children}<WhatsAppFloat label={messages.common.whatsappFloat} /></NextIntlClientProvider></body></html>;
}
