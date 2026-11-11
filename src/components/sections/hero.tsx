import { useCopy } from '@/i18n/copy';
import { Lines } from '@/components/ui/lines';
import { Fragment } from 'react';

export function Hero() {
  const copy = useCopy().hero;
  return <section id="home-hero" data-theme-trigger="dark" className="hero hero--cinematic" aria-labelledby="hero-heading">
    <div className="hero__content container">
      <h1 id="hero-heading" className="eyebrow" tabIndex={-1}><Lines text={copy.eyebrow} /></h1>
      <p className="hero__title"><Lines text={copy.title} /></p>
      <p className="hero__description"><Lines text={copy.description} /></p>
    </div>
    <div className="hero__bottom container">
      <p>{copy.regions.split(' · ').map((region, index) => <Fragment key={region}>{index > 0 && <> <span>·</span> </>}{region}</Fragment>)}</p>
    </div>
  </section>;
}
