'use client';

import Image from 'next/image';
import { useId } from 'react';
import { Arrow } from '@/components/ui/arrow';
import { Reveal } from '@/components/ui/reveal';
import { useSnapTrack } from '@/hooks/use-snap-track';
import { useCopy } from '@/i18n/copy';
import { featuredLaunch as launch, launchPanels } from '@/lib/launches';
import { site } from '@/lib/site';

// Horizontal showcase of the featured launch (Alverde by Locanda), right after
// the hero. Same scroll-snap pattern as BrandCarousel; one panel per topic.
export function LaunchShowcase() {
  const { launches: copy, common } = useCopy();
  const { track, position, move, onKeyDown } = useSnapTrack<HTMLUListElement>();
  const id = useId();
  const whatsapp = `${site.contact}?text=${encodeURIComponent(copy.intro.whatsappText)}`;
  const img = launch.images;

  const panels = {
    intro: <article className="launch-panel launch-panel--media">
      <div className="launch-panel__media"><Image src={img.hero.src} fill sizes="(max-width: 900px) 92vw, 48vw" alt={copy.intro.imageAlt} /></div>
      <div className="launch-panel__content">
        <p className="launch-panel__kicker">{copy.panels.intro}</p>
        <h3 className="launch-panel__title">{copy.intro.tagline}</h3>
        <p className="launch-panel__text">{copy.intro.text}</p>
        <a className="button button--primary launch-panel__cta" href={whatsapp} target="_blank" rel="noopener noreferrer">{copy.intro.cta}<Arrow /></a>
      </div>
    </article>,
    numbers: <article className="launch-panel launch-panel--numbers">
      <div className="launch-panel__content">
        <p className="launch-panel__kicker">{copy.panels.numbers}</p>
        <h3 className="launch-panel__title">{copy.numbers.title}</h3>
        <ul className="launch-stats">{launch.stats.map(stat => <li key={stat.id}><strong>{stat.value}</strong><span>{copy.numbers[stat.id]}</span></li>)}</ul>
        <p className="launch-panel__text">{copy.numbers.text}</p>
        <p className="launch-panel__signature">{copy.numbers.architect}</p>
      </div>
    </article>,
    leisure: <article className="launch-panel launch-panel--leisure">
      <figure className="launch-panel__media"><Image src={img.pool.src} fill sizes="(max-width: 900px) 92vw, 48vw" alt={copy.leisure.pool} loading="lazy" /><figcaption>{copy.leisure.pool}</figcaption></figure>
      <div className="launch-panel__content">
        <p className="launch-panel__kicker">{copy.panels.leisure}</p>
        <h3 className="launch-panel__title">{copy.leisure.title}</h3>
        <p className="launch-panel__text">{copy.leisure.text}</p>
        <ul className="launch-thumbs">{launch.amenities.map(item => <li key={item}><figure><Image src={img[item].src} width={img[item].width} height={img[item].height} sizes="(max-width: 900px) 44vw, 14vw" alt={copy.leisure[item]} loading="lazy" /><figcaption>{copy.leisure[item]}</figcaption></figure></li>)}</ul>
      </div>
    </article>,
    mall: <article className="launch-panel launch-panel--media">
      <div className="launch-panel__media"><Image src={img.mall.src} fill sizes="(max-width: 900px) 92vw, 48vw" alt={copy.mall.imageAlt} loading="lazy" /></div>
      <div className="launch-panel__content">
        <p className="launch-panel__kicker">{copy.panels.mall}</p>
        <h3 className="launch-panel__title">{copy.mall.title}</h3>
        <p className="launch-panel__text">{copy.mall.text}</p>
        <p className="launch-panel__signature">{copy.mall.items}</p>
      </div>
    </article>,
    units: <article className="launch-panel launch-panel--units">
      <div className="launch-panel__content">
        <p className="launch-panel__kicker">{copy.panels.units}</p>
        <h3 className="launch-panel__title">{copy.units.title}</h3>
        <ul className="launch-units">{launch.typologies.map(type => <li key={type}><h4>{copy.units[type].name}</h4><strong>{copy.units[type].area}</strong><p>{copy.units[type].text}</p></li>)}</ul>
      </div>
    </article>,
    location: <article className="launch-panel launch-panel--location">
      <div className="launch-panel__content">
        <p className="launch-panel__kicker">{copy.panels.location}</p>
        <h3 className="launch-panel__title">{copy.location.title}</h3>
        <address className="launch-panel__address">{copy.location.address}</address>
        <p className="launch-panel__text">{copy.location.access}</p>
        <div className="launch-panel__actions">
          <a className="button button--primary" href={whatsapp} target="_blank" rel="noopener noreferrer">{copy.intro.cta}<Arrow /></a>
          <a className="button button--secondary" href={launch.mapUrl} target="_blank" rel="noopener noreferrer">{copy.location.map}<Arrow diagonal /></a>
        </div>
      </div>
      <div className="launch-panel__content launch-nearby">
        <h4>{copy.location.nearby}</h4>
        <ul>{launch.nearby.map(place => <li key={place.name}><span>{place.name}</span><strong>{place.minutes} {copy.location.minutes}</strong></li>)}</ul>
      </div>
    </article>,
  };

  return <section id="lancamentos" data-theme-trigger="dark" className="property-section launch section-space" aria-labelledby="launch-heading" aria-roledescription={common.carousel}>
    <div className="container">
      <Reveal><div className="section-heading launch__heading"><div>
        <p className="eyebrow">{copy.eyebrow}</p>
        <h2 id="launch-heading">{launch.name} <span>{launch.signature}</span></h2>
      </div></div></Reveal>
      <div className="carousel-stage">
        <button type="button" className="round-button round-button--previous carousel-side carousel-side--previous" aria-label={copy.previous} aria-controls={id} disabled={position.start} onClick={() => move(-1)}><Arrow /></button>
        <ul ref={track} id={id} className="property-track launch-track" tabIndex={0} aria-label={copy.label} onKeyDown={onKeyDown}>
          {launchPanels.map((panel, index) => <li key={panel} aria-label={`${index + 1} ${common.of} ${launchPanels.length}: ${copy.panels[panel]}`}>{panels[panel]}</li>)}
        </ul>
        <button type="button" className="round-button carousel-side carousel-side--next" aria-label={copy.next} aria-controls={id} disabled={position.end} onClick={() => move(1)}><Arrow /></button>
      </div>
      <div className="carousel-footer"><p>{copy.drag} <span aria-hidden="true">↔</span><small className="launch__disclaimer">{copy.disclaimer}</small></p><span className="carousel-count" aria-live="polite">{String(position.index + 1).padStart(2, '0')} <span>/ {String(launchPanels.length).padStart(2, '0')}</span></span></div>
    </div>
  </section>;
}
