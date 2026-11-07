import { Header } from '@/components/sections/header';
import { Hero } from '@/components/sections/hero';
import { Arrow } from '@/components/ui/arrow';
import Link from 'next/link';
import { Reveal } from '@/components/ui/reveal';
import { PropertyCarousel } from '@/features/properties/components/property-carousel';
import { getFeaturedProperties } from '@/features/properties/data/repository';
import { SalesRentalHighlights } from '@/components/sections/sales-rental-highlights';
import { ContactCta } from '@/components/sections/contact-cta';
import { SiteFooter } from '@/components/sections/site-footer';
import { HomeIntro } from '@/components/sections/home-intro';
import { HomeTheme } from '@/components/theme/home-theme';

export default async function Home() {
  const properties = await getFeaturedProperties();
  return <HomeTheme><HomeIntro>
    <div id="header-sentinel" aria-hidden="true" />
    <Header />
    <main id="conteudo">
      <Hero cinematic />
      <div className="home-after-hero">
      <PropertyCarousel properties={properties} />
      <SalesRentalHighlights properties={properties} />
      <section id="proximo-horizonte" data-theme-trigger="light" className="intro container" aria-labelledby="intro-heading">
        <Reveal><p className="eyebrow">Horizonte Global Imóveis</p>
        <div className="intro__body"><h2 id="intro-heading">Cada mudança começa<br />com uma boa conversa.</h2><div><p>Compra, venda ou um novo investimento. Uma proposta de atendimento personalizado para encontrar o seu próximo lugar no Brasil ou em Portugal.</p><Link className="text-link" href="/sobre">Conheça a Horizonte Global <Arrow diagonal /></Link></div></div></Reveal>
      </section>
      <ContactCta />
      </div>
    </main>
    <SiteFooter />
  </HomeIntro></HomeTheme>;
}
