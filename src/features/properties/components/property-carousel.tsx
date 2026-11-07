'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { Arrow } from '@/components/ui/arrow';
import { DemoNotice } from '@/components/ui/demo-notice';
import { Reveal } from '@/components/ui/reveal';
import { PropertyCard } from './property-card';
import type { Property } from '../types';

export function PropertyCarousel({ properties }: { properties: readonly Property[] }) {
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

  return <section id="imoveis-destaque" data-theme-trigger="dark" className="property-section section-space" aria-labelledby="featured-heading" aria-roledescription="carrossel">
    <div className="container">
      <Reveal><div className="section-heading"><div><p className="eyebrow">Oportunidades de hoje</p><h2 id="featured-heading">Imóveis em destaque.</h2></div><div className="section-heading__aside"><p>Uma seleção para imaginar o que vem depois.<br />Da serra a novas possibilidades.</p><Link href="/imoveis" className="text-link">Explore a seleção <Arrow diagonal /></Link></div></div></Reveal>
      <DemoNotice />
      <div className="carousel-stage">
        <button type="button" className="round-button round-button--previous carousel-side carousel-side--previous" aria-label="Imóvel anterior" aria-controls={id} disabled={position.start} onClick={() => move(-1)}><Arrow /></button>
        <ul ref={track} id={id} className="property-track" tabIndex={0} aria-label="Seleção de imóveis demonstrativos" onKeyDown={event => { if (event.target === event.currentTarget && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) { event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1); } }}>
          {properties.map(property => <li key={property.id}><PropertyCard property={property} /></li>)}
        </ul>
        <button type="button" className="round-button carousel-side carousel-side--next" aria-label="Próximo imóvel" aria-controls={id} disabled={position.end} onClick={() => move(1)}><Arrow /></button>
      </div>
      <div className="carousel-footer"><p>Arraste para descobrir <span aria-hidden="true">↔</span></p><span className="carousel-count" aria-live="polite">{String(position.index + 1).padStart(2, '0')} <span>/ {String(properties.length).padStart(2, '0')}</span></span></div>
    </div>
  </section>;
}
