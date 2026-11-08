import type { ReactNode } from 'react';

// The wrapper owns the palette from SSR onward. No document attributes, body
// styles, scroll observers or persisted settings are shared with the homepage.
export function InternalTheme({ children }: { children: ReactNode }) {
  return <div className="internal-theme" data-internal-theme="light">{children}</div>;
}
