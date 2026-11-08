import { pageMetadata } from '@/lib/seo';
import { Header } from '@/components/sections/header';
import { SiteFooter } from '@/components/sections/site-footer';
import { InternalTheme } from '@/components/theme/internal-theme';
import { NewsletterCarousel } from '@/components/sections/newsletter-carousel';
import { NewsletterForm } from '@/components/forms/newsletter-form';
import { newsletterSlides } from '@/lib/newsletter';

export const metadata = pageMetadata('Novidades em Itaipava e na serra | Horizonte Global', 'Acompanhe as novidades da Horizonte Global Imóveis e conheça o lançamento Studios Locanda em Itaipava. Cadastre seu email para receber novidades.', '/novidades');

export default function NewsPage() {
  return <InternalTheme><Header surface="light" solid />
    <main id="conteudo" className="inner-page newsletter-page container">
      <div className={`newsletter-feature${newsletterSlides.length === 0 ? ' newsletter-feature--without-image' : ''}`}>
        <NewsletterCarousel slides={newsletterSlides} />
        <section className="newsletter-signup" aria-labelledby="newsletter-heading">
          <p className="eyebrow">Horizonte Global</p>
          <h1 id="newsletter-heading">Receba nossas<br />novidades.</h1>
          <p>Deixe seu email e acompanhe os próximos capítulos da Horizonte Global.</p>
          <NewsletterForm />
        </section>
      </div>
    </main>
    <SiteFooter />
  </InternalTheme>;
}
