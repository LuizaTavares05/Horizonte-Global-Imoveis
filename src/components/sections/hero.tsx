import { useCopy } from '@/i18n/copy';
import { Lines } from '@/components/ui/lines';
import { Fragment } from 'react';
import { PropertyButtons } from './properties-menu';
import { HomeIntroScene } from './home-intro-scene';

export function Hero() {
  const copy = useCopy().hero;
  return <section id="home-hero" data-theme-trigger="dark" className="hero hero--cinematic" aria-labelledby="hero-heading">
    {/* The photo lives inside the hero (absolute, inset 0): it always matches the
        hero height from the first paint, with no JavaScript measurement. */}
    <HomeIntroScene />
    <div className="hero__content container">
      <h1 id="hero-heading" className="eyebrow" tabIndex={-1}><Lines text={copy.eyebrow} /></h1>
      <p className="hero__title"><Lines text={copy.title} /></p>
      <p className="hero__description"><Lines text={copy.description} /></p>
      <PropertyButtons className="hero__property-buttons" />
    </div>
    <div className="hero__bottom container">
      <p>{copy.regions.split(' · ').map((region, index) => <Fragment key={region}>{index > 0 && <> <span>·</span> </>}{region}</Fragment>)}</p>
    </div>
  </section>;
}
