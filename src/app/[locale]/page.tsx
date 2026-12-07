import { Header } from '@/components/sections/header';
import { Hero } from '@/components/sections/hero';
import { LaunchShowcase } from '@/components/sections/launch-showcase';
import { DevelopmentsShowcase } from '@/components/sections/developments-showcase';
import { BrandCarousel } from '@/components/sections/brand-carousel';
import { BrandAbout } from '@/components/sections/brand-about';
import { ContactCta } from '@/components/sections/contact-cta';
import { SiteFooter } from '@/components/sections/site-footer';
import { HomeIntro } from '@/components/sections/home-intro';
import { HomeTheme } from '@/components/theme/home-theme';
import { BusinessSchema } from '@/components/sections/business-schema';
import { initLocale, localizedMetadata, type LocaleProps } from '@/i18n/server';


export async function generateMetadata({ params }: LocaleProps) { return localizedMetadata(params, 'home', '/'); }
export default async function Home({ params }: LocaleProps) {
  await initLocale(params);
  return <HomeTheme><BusinessSchema /><HomeIntro>
    <div id="header-sentinel" aria-hidden="true" />
    <Header surface="dark" />
    <main id="conteudo">
      <Hero />
      <div className="home-after-hero">
      <LaunchShowcase />
      <DevelopmentsShowcase />
      <BrandCarousel />
      <BrandAbout />
      <ContactCta />
      </div>
    </main>
    <SiteFooter />
  </HomeIntro></HomeTheme>;
}
