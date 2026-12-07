'use client';

import { useEffect, useRef } from 'react';
import { useCopy } from '@/i18n/copy';
import { propertyDestinations } from '@/lib/site';
import brazilOutline from '@/components/assets/images/brasil-preenchido-dourado.svg';
import portugalOutline from '@/components/assets/images/portugal-preenchido-dourado.svg';

function PropertyLink({ country, label, href }: { country: 'brazil' | 'portugal'; label: string; href: string }) {
  const image = country === 'brazil' ? brazilOutline : portugalOutline;
  return <a href={href} target="_blank" rel="noopener noreferrer">
    {/* eslint-disable-next-line @next/next/no-img-element */}<img src={image.src} width="22" height="28" alt="" aria-hidden="true" />
    <span>{label}</span>
  </a>;
}

// Same buttons that used to sit in the header; now shown under the hero copy.
export function PropertyButtons({ className = '' }: { className?: string }) {
  const copy = useCopy().header;
  return <nav className={`header-property-buttons ${className}`.trim()} aria-label={copy.properties}>
    <a className="header-property-button" href={propertyDestinations.brazil} target="_blank" rel="noopener noreferrer">
      {/* eslint-disable-next-line @next/next/no-img-element */}<img src={brazilOutline.src} width="22" height="28" alt="" aria-hidden="true" /><span className="header-property-divider" aria-hidden="true" /><span>{copy.propertiesBrazil}</span>
    </a>
    <a className="header-property-button" href={propertyDestinations.portugal} target="_blank" rel="noopener noreferrer">
      {/* eslint-disable-next-line @next/next/no-img-element */}<img src={portugalOutline.src} width="22" height="28" alt="" aria-hidden="true" /><span className="header-property-divider" aria-hidden="true" /><span>{copy.propertiesPortugal}</span>
    </a>
  </nav>;
}

export function PropertiesMenu() {
  const copy = useCopy().header;
  const details = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (details.current && !details.current.contains(event.target as Node)) details.current.open = false;
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && details.current?.open) {
        details.current.open = false;
        details.current.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  return <details ref={details} className="mobile-properties-menu">
    <summary className="mobile-properties-menu__summary">{copy.properties}</summary>
    <div className="mobile-properties-menu__links" role="navigation" aria-label={copy.properties}>
      <PropertyLink country="brazil" label={copy.propertiesBrazil} href={propertyDestinations.brazil} />
      <PropertyLink country="portugal" label={copy.propertiesPortugal} href={propertyDestinations.portugal} />
    </div>
  </details>;
}
