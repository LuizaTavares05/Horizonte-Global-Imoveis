'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!element || reducedMotion.matches || !('IntersectionObserver' in window)) return;
    const bounds = element.getBoundingClientRect();
    if (bounds.top < window.innerHeight && bounds.bottom > 0) {
      element.dataset.reveal = 'visible';
      return;
    }
    // Progressive enhancement: server-rendered content stays visible without JS.
    element.dataset.reveal = 'pending';
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { element.dataset.reveal = 'visible'; observer.disconnect(); }
    }, { threshold: 0.08, rootMargin: '0px 0px -32px 0px' });
    observer.observe(element);
    const stop = () => { if (reducedMotion.matches) { element.dataset.reveal = 'visible'; observer.disconnect(); } };
    reducedMotion.addEventListener('change', stop);
    return () => { observer.disconnect(); reducedMotion.removeEventListener('change', stop); delete element.dataset.reveal; };
  }, []);
  return <div ref={ref} className={`reveal ${className}`} style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}>{children}</div>;
}
