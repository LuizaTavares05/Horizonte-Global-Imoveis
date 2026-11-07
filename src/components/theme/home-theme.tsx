'use client';

import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

type Surface = 'dark' | 'light';
const HomeSurfaceContext = createContext<Surface>('dark');
export const useHomeSurface = () => useContext(HomeSurfaceContext);

// Fixed page theme: reuse the same palette and header context without the
// home's scroll observers or section activation points.
export function PageTheme({ children, surface = 'dark' }: { children: ReactNode; surface?: Surface }) {
  useLayoutEffect(() => {
    const previous = document.documentElement.getAttribute('data-home-theme');
    document.documentElement.dataset.homeTheme = surface;
    return () => {
      if (previous === null) delete document.documentElement.dataset.homeTheme;
      else document.documentElement.setAttribute('data-home-theme', previous);
    };
  }, [surface]);

  return <HomeSurfaceContext.Provider value={surface}><div className="home-theme page-theme" data-theme={surface}>{children}</div></HomeSurfaceContext.Provider>;
}

export function HomeTheme({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const current = useRef<Surface>('dark');
  const [surface, setSurface] = useState<Surface>('dark');

  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    const triggers = [...element.querySelectorAll<HTMLElement>('[data-theme-trigger]')];
    const previous = document.documentElement.getAttribute('data-home-theme');
    let observer: IntersectionObserver | null = null;
    let line = 0;
    const apply = (next: Surface) => {
      document.documentElement.dataset.homeTheme = next;
      if (current.current !== next) { current.current = next; setSurface(next); }
    };
    const update = () => {
      let next: Surface = 'dark';
      // The last section to cross the activation line owns the entire canvas.
      for (const trigger of triggers) {
        if (trigger.getBoundingClientRect().top <= line) next = trigger.dataset.themeTrigger === 'light' ? 'light' : 'dark';
      }
      apply(next);
    };
    const observe = () => {
      observer?.disconnect();
      const headerHeight = element.querySelector('header.header')?.getBoundingClientRect().height ?? 0;
      line = Math.min(innerHeight - 1, Math.round(Math.max(headerHeight + 16, innerHeight * 0.55)));
      update();
      if (!('IntersectionObserver' in window)) return;
      observer = new IntersectionObserver(update, { rootMargin: `-${Math.max(0, line - 1)}px 0px -${Math.max(0, innerHeight - line)}px 0px`, threshold: 0 });
      triggers.forEach(trigger => observer!.observe(trigger));
    };
    observe();
    const resize = new ResizeObserver(update);
    resize.observe(element);
    window.addEventListener('resize', observe);
    return () => {
      observer?.disconnect();
      resize.disconnect();
      window.removeEventListener('resize', observe);
      if (previous === null) delete document.documentElement.dataset.homeTheme;
      else document.documentElement.setAttribute('data-home-theme', previous);
    };
  }, []);

  return <HomeSurfaceContext.Provider value={surface}><div ref={root} className="home-theme" data-theme={surface} onFocusCapture={event => {
    const trigger = (event.target as HTMLElement).closest<HTMLElement>('[data-theme-trigger]');
    if (!trigger) return;
    const next = trigger.dataset.themeTrigger === 'light' ? 'light' : 'dark';
    current.current = next;
    document.documentElement.dataset.homeTheme = next;
    setSurface(next);
  }}>{children}</div></HomeSurfaceContext.Provider>;
}
