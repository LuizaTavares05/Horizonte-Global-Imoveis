import type { Metadata } from 'next';
import { Header } from '@/components/sections/header';
import { SiteFooter } from '@/components/sections/site-footer';
import { PropertySubmissionForm } from '@/components/forms/property-submission-form';
import { InternalTheme } from '@/components/theme/internal-theme';

export const metadata: Metadata = {
  title: 'Anunciar imóvel | Horizonte Global Imóveis',
  description: 'Apresente seu imóvel à equipe da Horizonte Global para conversar sobre venda ou locação.',
  alternates: { canonical: '/anuncie' },
  openGraph: { title: 'Anunciar imóvel | Horizonte Global Imóveis', url: '/anuncie' },
};

export default function AdvertisePage() {
  return <InternalTheme variant="dark-2"><Header solid /><main id="conteudo" className="inner-page service-page advertise-page container">
    <header className="service-page__heading"><h1>Seu imóvel pode ser um novo começo.</h1><p>Quer vender ou alugar? Apresente seu imóvel e converse com a Horizonte Global sobre os próximos passos.</p></header>
    <PropertySubmissionForm />
  </main><SiteFooter /></InternalTheme>;
}
