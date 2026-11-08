'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { usePathname } from 'next/navigation';
import { useCopy } from '@/i18n/copy';
import { internalPathname, localizedHref, locales, type Locale } from '@/i18n/routing';

const flags = { 'pt-BR': 'br', 'pt-PT': 'pt', en: 'gb' } as const;
const labels = { 'pt-BR': 'br', 'pt-PT': 'pt', en: 'en' } as const;
export function LanguageSwitcher() {
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const copy = useCopy().header;
  const details = useRef<HTMLDetailsElement>(null);
  const [suffix, setSuffix] = useState('');
  useEffect(() => {
    const update = () => setSuffix(window.location.search + window.location.hash);
    update(); window.addEventListener('hashchange', update);
    const close = (event: PointerEvent) => { if (!details.current?.contains(event.target as Node) && details.current) details.current.open = false; };
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape' && details.current?.open) { details.current.open = false; details.current.querySelector('summary')?.focus(); } };
    document.addEventListener('pointerdown', close); document.addEventListener('keydown', escape);
    return () => { window.removeEventListener('hashchange', update); document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', escape); };
  }, [pathname]);
  return <details className="language-switcher" ref={details} name="header-selectors">
    <summary aria-label={`${copy.language}: ${copy[labels[locale]]}`} title={copy.language}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/flags/${flags[locale]}.svg`} width="44" height="44" alt="" />
    </summary>
    <nav aria-label={copy.language}>{locales.map(language => <a key={language} href={localizedHref(language, internalPathname(pathname)) + suffix} hrefLang={language} lang={language} aria-current={language === locale ? 'true' : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/flags/${flags[language]}.svg`} width="24" height="16" alt="" />{copy[labels[language]]}
    </a>)}</nav>
  </details>;
}
