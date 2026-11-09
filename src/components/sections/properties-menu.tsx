'use client';

import { useEffect, useRef } from 'react';
import { useCopy } from '@/i18n/copy';
import { propertyDestinations } from '@/lib/site';
import { Arrow } from '@/components/ui/arrow';

export function PropertiesMenu() {
  const copy = useCopy().header;
  const details = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (details.current && !details.current.contains(event.target as Node)) details.current.open = false;
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && details.current?.open) {
        details.current.open = false;
        details.current.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, []);

  return <details ref={details} className="properties-menu" name="header-selectors">
    <summary className="button button--primary header__contact">{copy.properties} <Arrow diagonal /></summary>
    <nav aria-label={copy.properties}>
      <a href={propertyDestinations.brazil} target="_blank" rel="noopener noreferrer" onClick={() => { if (details.current) details.current.open = false; }}>{copy.propertiesBrazil} <Arrow diagonal /></a>
      <a href={propertyDestinations.portugal} target="_blank" rel="noopener noreferrer" onClick={() => { if (details.current) details.current.open = false; }}>{copy.propertiesPortugal} <Arrow diagonal /></a>
    </nav>
  </details>;
}
