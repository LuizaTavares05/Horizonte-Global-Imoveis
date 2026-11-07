'use client';

import { createContext, useContext, type ReactNode } from 'react';

type InternalVariant = 'light' | 'dark' | 'dark-2';
const InternalThemeContext = createContext<InternalVariant | null>(null);

export const useInternalTheme = () => useContext(InternalThemeContext);

// The wrapper owns the palette from SSR onward. No document attributes, body
// styles, scroll observers or persisted settings are shared with the homepage.
export function InternalTheme({ variant, children }: { variant: InternalVariant; children: ReactNode }) {
  return <InternalThemeContext.Provider value={variant}><div className="internal-theme" data-internal-theme={variant}>{children}</div></InternalThemeContext.Provider>;
}
