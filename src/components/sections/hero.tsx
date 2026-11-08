import { useCopy } from '@/i18n/copy';
import { Lines } from '@/components/ui/lines';

export function Hero() {
  const copy = useCopy().hero;
  return <section id="home-hero" data-theme-trigger="dark" className="hero hero--cinematic" aria-labelledby="hero-heading">
    <div className="hero__content container">
      <p className="eyebrow">{copy.eyebrow}</p>
      <h1 id="hero-heading" tabIndex={-1}><Lines text={copy.title} /></h1>
      <p className="hero__description"><Lines text={copy.description} /></p>
    </div>
    <div className="hero__bottom container">
      <p>Petrópolis <span>·</span> Itaipava <span>·</span> Araras <span>·</span> Portugal</p>
    </div>
  </section>;
}
