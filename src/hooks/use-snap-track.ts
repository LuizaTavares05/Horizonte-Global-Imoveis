'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

// Shared scroll-snap carousel behaviour: position/counter, buttons, keyboard
// arrows and reduced motion. Used by BrandCarousel and LaunchShowcase.
export function useSnapTrack<T extends HTMLElement>() {
  const track = useRef<T>(null);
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

  function onKeyDown(event: KeyboardEvent<T>) {
    if (event.target === event.currentTarget && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    }
  }

  return { track, position, move, onKeyDown };
}
