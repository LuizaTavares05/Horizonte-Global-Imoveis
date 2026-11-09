'use client';

import Image from 'next/image';
import { useCopy } from '@/i18n/copy';
import { useEffect, useId, useRef, useState } from 'react';
import { Arrow } from '@/components/ui/arrow';
import type { NewsletterSlide } from '@/lib/newsletter';

export function NewsletterCarousel({ slides }: { slides: readonly NewsletterSlide[] }) {
  const { news: copy, common } = useCopy();
  const track = useRef<HTMLDivElement>(null);
  const id = useId();
  const [current, setCurrent] = useState(0);
  const multiple = slides.length > 1;

  useEffect(() => {
    const element = track.current;
    if (!element || !multiple) return;
    const update = () => setCurrent(Math.max(0, Math.min(slides.length - 1, Math.round(element.scrollLeft / Math.max(1, element.clientWidth)))));
    element.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    update();
    return () => { element.removeEventListener('scroll', update); observer.disconnect(); };
  }, [multiple, slides.length]);

  function goTo(index: number) {
    const element = track.current;
    if (!element) return;
    const target = Math.max(0, Math.min(slides.length - 1, index));
    element.scrollTo({ left: element.clientWidth * target, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  const activeSlide = slides[current] ?? slides[0];
  if (!activeSlide) return null;

  return <section className={`newsletter-carousel${multiple ? ' newsletter-carousel--multiple' : ''}`} aria-label={copy.featured} aria-roledescription={multiple ? common.carousel : undefined}>
    <div ref={track} id={id} className="newsletter-carousel__track" style={{ aspectRatio: `${activeSlide.image.width} / ${activeSlide.image.height}` }} tabIndex={multiple ? 0 : undefined} onKeyDown={event => {
      if (multiple && event.target === event.currentTarget && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        event.preventDefault(); goTo(current + (event.key === 'ArrowRight' ? 1 : -1));
      }
    }}>
      {slides.map((slide, index) => <figure key={slide.id} className="newsletter-carousel__slide" role={multiple ? 'group' : undefined} aria-roledescription={multiple ? 'slide' : undefined} aria-label={multiple ? `${index + 1} ${common.of} ${slides.length}` : undefined} inert={multiple && index !== current}>
        <Image src={slide.image.src} width={slide.image.width} height={slide.image.height} sizes="(max-width: 800px) 91vw, (max-width: 1120px) 49vw, 548px" alt={slide.image.alt} style={{ objectPosition: slide.image.position }} preload={index === 0} loading={index === 0 ? undefined : 'lazy'} />
        {slide.caption && <figcaption>{slide.caption}</figcaption>}
      </figure>)}
    </div>
    {multiple && <div className="newsletter-carousel__controls">
      <button type="button" className="newsletter-carousel__previous" onClick={() => goTo(current - 1)} disabled={current === 0} aria-label={copy.previous} aria-controls={id}><Arrow /></button>
      <span role="status" aria-live="polite">{current + 1} / {slides.length}</span>
      <button type="button" onClick={() => goTo(current + 1)} disabled={current === slides.length - 1} aria-label={copy.next} aria-controls={id}><Arrow /></button>
    </div>}
  </section>;
}
