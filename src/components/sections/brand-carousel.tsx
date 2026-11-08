'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Arrow } from '@/components/ui/arrow';
import { Reveal } from '@/components/ui/reveal';
import { BrandValueIcon } from '@/components/ui/brand-value-icon';
import { brandContent } from '@/lib/content';
import { useCopy } from '@/i18n/copy';

// Keep the existing scroll-snap layout, controls and reduced-motion behavior.
export function BrandCarousel() {
  const { pillars: copy, common } = useCopy();
  const track = useRef<HTMLUListElement>(null);
  const id = useId();
  const [position, setPosition] = useState({ start: true, end: false, index: 0 });

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const update = () => {
      const first = element.firstElementChild as HTMLElement | null;
      const step = first ? first.offsetWidth + parseFloat(getComputedStyle(element).columnGap) : 1;
      setPosition({ start: element.scrollLeft < 2, end: element.scrollLeft + element.clientWidth >= element.scrollWidth - 2, index: Math.round(element.scrollLeft / step) });
    };
    element.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    update();
    return () => { element.removeEventListener('scroll', update); observer.disconnect(); };
  }, []);

  function move(direction: number) {
    const element = track.current;
    const card = element?.firstElementChild as HTMLElement | null;
    if (!element || !card) return;
    const distance = card.offsetWidth + parseFloat(getComputedStyle(element).columnGap);
    element.scrollBy({ left: distance * direction, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  return <section id="diferenciais" data-theme-trigger="dark" className="property-section brand-differentials section-space" aria-labelledby="brand-values-heading" aria-roledescription={common.carousel}>
    <div className="container">
      <Reveal><div className="section-heading"><div><p className="eyebrow">{copy.eyebrow}</p><h2 id="brand-values-heading">{copy.title}</h2></div></div></Reveal>
      <div className="carousel-stage">
        <button type="button" className="round-button round-button--previous carousel-side carousel-side--previous" aria-label={copy.previous} aria-controls={id} disabled={position.start} onClick={() => move(-1)}><Arrow /></button>
        <ul ref={track} id={id} className="property-track" tabIndex={0} aria-label={copy.label} onKeyDown={event => { if (event.target === event.currentTarget && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) { event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1); } }}>
          {brandContent.pillars.map(pillar => <li key={pillar.id}><article className="brand-card">
            <div className="brand-card__artwork" aria-hidden="true"><span>{pillar.number}</span><BrandValueIcon name={pillar.icon} /></div>
            <div className="brand-card__body"><h3>{copy[pillar.id].title}</h3><p>{copy[pillar.id].description}</p></div>
          </article></li>)}
        </ul>
        <button type="button" className="round-button carousel-side carousel-side--next" aria-label={copy.next} aria-controls={id} disabled={position.end} onClick={() => move(1)}><Arrow /></button>
      </div>
      <div className="carousel-footer"><p>{copy.drag} <span aria-hidden="true">↔</span></p><span className="carousel-count" aria-live="polite">{String(position.index + 1).padStart(2, '0')} <span>/ {String(brandContent.pillars.length).padStart(2, '0')}</span></span></div>
    </div>
  </section>;
}
