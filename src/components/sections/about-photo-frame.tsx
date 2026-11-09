'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';

export function AboutPhotoFrame({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const figure = ref.current;
    const copy = figure?.parentElement?.querySelector<HTMLElement>('.about-company__copy');
    const history = copy?.querySelector<HTMLDetailsElement>('.about-history');
    const summary = history?.querySelector('summary');
    if (!figure || !copy || !history || !summary) return;

    const measure = () => {
      const style = getComputedStyle(history);
      const closedHeight = summary.offsetHeight + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      const expandedHeight = history.open ? Math.max(0, history.offsetHeight - closedHeight) : 0;
      figure.style.setProperty('--about-photo-height', `${copy.offsetHeight - expandedHeight}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(copy);
    observer.observe(history);
    history.addEventListener('toggle', measure);
    return () => { observer.disconnect(); history.removeEventListener('toggle', measure); };
  }, []);

  return <figure ref={ref} id="equipe" className="about-team">{children}</figure>;
}
