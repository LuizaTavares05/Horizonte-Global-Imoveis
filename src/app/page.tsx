import { Header } from '@/components/sections/header';
import { Hero } from '@/components/sections/hero';
import { BrandCarousel } from '@/components/sections/brand-carousel';
import { BrandAbout } from '@/components/sections/brand-about';
import { ContactCta } from '@/components/sections/contact-cta';
import { SiteFooter } from '@/components/sections/site-footer';
import { HomeIntro } from '@/components/sections/home-intro';
import { HomeTheme } from '@/components/theme/home-theme';
import { BusinessSchema } from '@/components/sections/business-schema';

export default function Home() {
  return <HomeTheme><BusinessSchema /><HomeIntro>
    <div id="header-sentinel" aria-hidden="true" />
    <Header surface="dark" />
    <main id="conteudo">
      <Hero />
      <div className="home-after-hero">
      <BrandCarousel />
      <BrandAbout />
      <ContactCta />
      </div>
    </main>
    <SiteFooter />
  </HomeIntro></HomeTheme>;
}
