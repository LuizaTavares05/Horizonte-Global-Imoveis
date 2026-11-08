import type { Metadata } from 'next';
import { Header } from '@/components/sections/header';
import { SiteFooter } from '@/components/sections/site-footer';
import { InquiryForm } from '@/components/forms/inquiry-form';

export const metadata: Metadata = {
  title: 'Contato | Horizonte Global',
  description: 'Converse com a equipe da Horizonte Global. Tire suas dúvidas, apresente suas ideias e conheça nossa forma de trabalhar.',
  alternates: { canonical: '/contato' },
  openGraph: { title: 'Contato | Horizonte Global', url: '/contato' },
};

export default function ContactPage() {
  return <><Header surface="dark" solid /><main id="conteudo" className="inner-page service-page contact-page container">
    <header className="service-page__heading"><h1>Uma boa conversa.<br />Um novo horizonte.</h1><p>Quer conhecer melhor a Horizonte Global? Conte sua história, tire suas dúvidas e converse com a nossa equipe.</p></header>
    <InquiryForm />
  </main><SiteFooter /></>;
}
