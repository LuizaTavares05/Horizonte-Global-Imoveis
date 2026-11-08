'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { brandLogos, navigation, resolveNavigationHref, site } from '@/lib/site';
import { ButtonLink } from '@/components/ui/button-link';
import { useCopy, useLocaleHref } from '@/i18n/copy';
import { internalPathname } from '@/i18n/routing';
import { LanguageSwitcher } from './language-switcher';

export function Header({ solid = false, surface = 'dark' }: { solid?: boolean; surface?: 'light' | 'dark' }) {
  const pathname = internalPathname(usePathname());
  const copy = useCopy();
  const href = useLocaleHref();
  const labels = [copy.header.home, copy.header.team, copy.header.contact, copy.header.news];
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const sentinel = document.getElementById('header-sentinel');
    if (!sentinel) return;
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    function close(event: KeyboardEvent) {
      if (event.key === 'Escape' && menu.current) {
        menu.current.open = false;
        menu.current.querySelector('summary')?.focus();
      }
    }
    function outside(event: PointerEvent) {
      if (menu.current && !menu.current.contains(event.target as Node)) menu.current.open = false;
    }
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', outside);
    return () => { document.removeEventListener('keydown', close); document.removeEventListener('pointerdown', outside); };
  }, [open]);

  return <header data-surface={surface} className={`header ${solid || scrolled || open ? 'header--solid' : ''}`}>
    <div className="header__inner container">
      <a href={href('/#home-hero')} className="brand" aria-label={copy.common.homeLabel}>
        <span className="brand__artwork" aria-hidden="true">
          {/* Official transparent variants; their internal colors are unchanged. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brand__logo brand__logo--dark" src={brandLogos.dark} width="2720" height="1814" alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brand__logo brand__logo--light" src={brandLogos.light} width="2720" height="1814" alt="" />
        </span>
      </a>
      <nav className="desktop-nav" aria-label={copy.header.mainNav}>
        {navigation.map((item, index) => <Link key={item.href} href={href(resolveNavigationHref(item.href))} scroll aria-current={pathname === item.href || (pathname === '/' && item.href === '/#home-hero') ? 'page' : undefined}>{labels[index]}</Link>)}
      </nav>
      <div className="header__actions"><ButtonLink href={site.originalUrl} target="_blank" rel="noopener noreferrer" className="header__contact" arrow={false}>{copy.header.properties} ↗</ButtonLink><LanguageSwitcher /></div>
      <details ref={menu} className="mobile-menu" onToggle={event => setOpen(event.currentTarget.open)}>
        <summary aria-label={open ? copy.header.close : copy.header.open}><span /><span /><span /></summary>
        <nav aria-label={copy.header.mobileNav}>
          {navigation.map((item, index) => <Link key={item.href} href={href(resolveNavigationHref(item.href))} scroll aria-current={pathname === item.href || (pathname === '/' && item.href === '/#home-hero') ? 'page' : undefined} onClick={() => { if (menu.current) menu.current.open = false; }}>{labels[index]}</Link>)}
          <a href={site.originalUrl} target="_blank" rel="noopener noreferrer">{copy.common.portal} <span aria-hidden="true">↗</span></a>
        </nav>
      </details>
    </div>
  </header>;
}
