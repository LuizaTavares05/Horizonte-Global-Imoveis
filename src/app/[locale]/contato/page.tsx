import { initLocale, localeCopy, localizedMetadata, type LocaleProps } from '@/i18n/server';
import { Lines } from '@/components/ui/lines';
import { ButtonLink } from '@/components/ui/button-link';
import { site } from '@/lib/site';
import { Header } from '@/components/sections/header';
import { SiteFooter } from '@/components/sections/site-footer';
import { InquiryForm } from '@/components/forms/inquiry-form';

export async function generateMetadata({ params }: LocaleProps) { return localizedMetadata(params, 'contact', '/contato'); }

export default async function ContactPage({ params }: LocaleProps) {
  const copy = (await localeCopy(await initLocale(params))).contact;
  return <><Header surface="dark" solid /><main id="conteudo" className="inner-page service-page contact-page container">
    <header className="service-page__heading"><h1><Lines text={copy.title} /></h1><p>{copy.description}</p><br /><ButtonLink href={site.contact}>{copy.direct}</ButtonLink></header>
    <InquiryForm />
  </main><SiteFooter /></>;
}
