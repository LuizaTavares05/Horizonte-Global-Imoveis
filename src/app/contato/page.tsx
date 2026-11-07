import type { Metadata } from 'next';
import { Header } from '@/components/sections/header';
import { SiteFooter } from '@/components/sections/site-footer';
import { InquiryForm } from '@/components/forms/inquiry-form';

export const metadata: Metadata = {
  title: 'Contato | Horizonte Global Imóveis',
  description: 'Fale com a Horizonte Global Imóveis sobre compra, venda, locação e investimentos imobiliários.',
  alternates: { canonical: '/contato' },
  openGraph: { title: 'Contato | Horizonte Global Imóveis', url: '/contato' },
};

export default function ContactPage() {
  return <><Header solid /><main id="conteudo" className="inner-page service-page contact-page container">
    <header className="service-page__heading"><h1>Uma boa conversa.<br />Um novo horizonte.</h1><p>Compra, venda, locação ou investimento. Conte à nossa equipe o que você procura.</p></header>
    <InquiryForm />
  </main><SiteFooter /></>;
}
