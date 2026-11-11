'use client';

import { useCopy } from '@/i18n/copy';
import { propertyDestinations } from '@/lib/site';
import brazilOutline from '@/components/assets/images/brasil-preenchido-dourado.svg';
import portugalOutline from '@/components/assets/images/portugal-preenchido-dourado.svg';

export function PropertyButtons() {
  const copy = useCopy().header;
  return <nav className="header-property-buttons" aria-label={copy.properties}>
    <a className="header-property-button" href={propertyDestinations.brazil} target="_blank" rel="noopener noreferrer">
      {/* eslint-disable-next-line @next/next/no-img-element */}<img src={brazilOutline.src} width="22" height="28" alt="" aria-hidden="true" /><span className="header-property-divider" aria-hidden="true" /><span>{copy.propertiesBrazil}</span>
    </a>
    <a className="header-property-button" href={propertyDestinations.portugal} target="_blank" rel="noopener noreferrer">
      {/* eslint-disable-next-line @next/next/no-img-element */}<img src={portugalOutline.src} width="22" height="28" alt="" aria-hidden="true" /><span className="header-property-divider" aria-hidden="true" /><span>{copy.propertiesPortugal}</span>
    </a>
  </nav>;
}
