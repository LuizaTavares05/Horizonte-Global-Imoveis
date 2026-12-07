'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

// Shared scroll-snap carousel behaviour: position/counter, buttons, keyboard
// arrows and reduced motion. Used by BrandCarousel and LaunchShowcase.
// loop: number of real items when the track renders three copies of them
// (clones before and after). When scrolling settles on a clone, the track jumps
// instantly to the identical real item, so the carousel never reaches an end.
export function useSnapTrack<T extends HTMLElement>({ loop = 0 }: { loop?: number } = {}) {
  const track = useRef<T>(null);
  const [position, setPosition] = useState({ start: true, end: false, index: 0 });

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const stepOf = () => {
      const first = element.firstElementChild as HTMLElement | null;
      return first ? first.offsetWidth + parseFloat(getComputedStyle(element).columnGap) : 1;
    };
    const looping = () => loop > 0 && element.children.length >= loop * 3;
    const update = () => {
      const index = Math.round(element.scrollLeft / stepOf());
      if (looping()) setPosition({ start: false, end: false, index: ((index % loop) + loop) % loop });
      else setPosition({ start: element.scrollLeft < 2, end: element.scrollLeft + element.clientWidth >= element.scrollWidth - 2, index });
    };
    const wrap = () => {
      if (!looping()) return;
      const step = stepOf();
      const index = Math.round(element.scrollLeft / step);
      if (index < loop) element.scrollLeft += loop * step;
      else if (index >= loop * 2) element.scrollLeft -= loop * step;
    };
    // scrollend is not available everywhere: fall back to a short idle timer.
    let idle = 0;
    const supportsScrollEnd = 'onscrollend' in window;
    const scroll = () => {
      update();
      if (!supportsScrollEnd) { window.clearTimeout(idle); idle = window.setTimeout(wrap, 160); }
    };
    element.addEventListener('scroll', scroll, { passive: true });
    if (supportsScrollEnd) element.addEventListener('scrollend', wrap);
    const observer = new ResizeObserver(update);
    observer.observe(element);
    update();
    return () => {
      window.clearTimeout(idle);
      element.removeEventListener('scroll', scroll);
      element.removeEventListener('scrollend', wrap);
      observer.disconnect();
    };
  }, [loop]);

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
