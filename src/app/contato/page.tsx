import { pageMetadata } from '@/lib/seo';
import { ButtonLink } from '@/components/ui/button-link';
import { site } from '@/lib/site';
import { Header } from '@/components/sections/header';
import { SiteFooter } from '@/components/sections/site-footer';
import { InquiryForm } from '@/components/forms/inquiry-form';

export const metadata = pageMetadata('Contato com a imobiliária | Horizonte Global', 'Fale com a Horizonte Global Imóveis sobre compra, venda e locação em Petrópolis, Itaipava e Araras. Atendimento por WhatsApp, telefone ou email.', '/contato');

export default function ContactPage() {
  return <><Header surface="dark" solid /><main id="conteudo" className="inner-page service-page contact-page container">
    <header className="service-page__heading"><h1>Uma boa conversa.<br />Um novo horizonte.</h1><p>Quer comprar, vender ou alugar em Petrópolis, Itaipava ou Araras? Fale diretamente pelo WhatsApp ou envie sua mensagem pelo formulário abaixo.</p><br /><ButtonLink href={site.contact}>Falar direto no WhatsApp</ButtonLink></header>
    <InquiryForm />
  </main><SiteFooter /></>;
}
