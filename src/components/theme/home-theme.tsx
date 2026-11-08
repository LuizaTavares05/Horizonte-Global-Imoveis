'use client';

import { createContext, useContext, useLayoutEffect, type ReactNode } from 'react';

type Surface = 'dark' | 'light';
const HomeSurfaceContext = createContext<Surface>('dark');
export const useHomeSurface = () => useContext(HomeSurfaceContext);

// Fixed page palette. Header variants are selected independently by each page.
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
  return <PageTheme surface="dark">{children}</PageTheme>;
}
