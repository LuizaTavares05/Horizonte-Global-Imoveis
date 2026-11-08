import { initLocale, localeCopy, localizedMetadata, type LocaleProps } from '@/i18n/server';
import { Lines } from '@/components/ui/lines';
import { Header } from '@/components/sections/header';
import { SiteFooter } from '@/components/sections/site-footer';
import { InternalTheme } from '@/components/theme/internal-theme';
import { NewsletterCarousel } from '@/components/sections/newsletter-carousel';
import { NewsletterForm } from '@/components/forms/newsletter-form';
import { newsletterSlides } from '@/lib/newsletter';

export async function generateMetadata({ params }: LocaleProps) { return localizedMetadata(params, 'news', '/novidades'); }

export default async function NewsPage({ params }: LocaleProps) {
  const copy = (await localeCopy(await initLocale(params))).news;
  return <InternalTheme><Header surface="light" solid />
    <main id="conteudo" className="inner-page newsletter-page container">
      <div className={`newsletter-feature${newsletterSlides.length === 0 ? ' newsletter-feature--without-image' : ''}`}>
        <NewsletterCarousel slides={newsletterSlides.map(slide => ({ ...slide, image: { ...slide.image, alt: slide.id === 'locanda-itaipava' ? copy.slideAlt : slide.image.alt } }))} />
        <section className="newsletter-signup" aria-labelledby="newsletter-heading">
          <p className="eyebrow">Horizonte Global</p>
          <h1 id="newsletter-heading"><Lines text={copy.title} /></h1>
          <p>{copy.description}</p>
          <NewsletterForm />
        </section>
      </div>
    </main>
    <SiteFooter />
  </InternalTheme>;
}
