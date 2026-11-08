'use client';

import { useLayoutEffect, type ReactNode } from 'react';

// Fixed page palette. Header variants are selected independently by each page.
export function HomeTheme({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    const previous = document.documentElement.getAttribute('data-home-theme');
    document.documentElement.dataset.homeTheme = 'dark';
    return () => {
      if (previous === null) delete document.documentElement.dataset.homeTheme;
      else document.documentElement.setAttribute('data-home-theme', previous);
    };
  }, []);

  return <div className="home-theme page-theme" data-theme="dark">{children}</div>;
}
