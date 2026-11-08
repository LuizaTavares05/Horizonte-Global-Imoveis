'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { brandLogos, navigation, resolveNavigationHref, site } from '@/lib/site';
import { ButtonLink } from '@/components/ui/button-link';

export function Header({ solid = false, surface = 'dark' }: { solid?: boolean; surface?: 'light' | 'dark' }) {
  const pathname = usePathname();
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
      <a href="/#home-hero" className="brand" aria-label="Horizonte Global — início">
        <span className="brand__artwork" aria-hidden="true">
          {/* Official transparent variants; their internal colors are unchanged. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brand__logo brand__logo--dark" src={brandLogos.dark} width="2720" height="1814" alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brand__logo brand__logo--light" src={brandLogos.light} width="2720" height="1814" alt="" />
        </span>
      </a>
      <nav className="desktop-nav" aria-label="Navegação principal">
        {navigation.map(item => <Link key={item.label} href={resolveNavigationHref(item.href)} scroll aria-current={pathname === item.href || (pathname === '/' && item.href === '/#home-hero') ? 'page' : undefined}>{item.label}</Link>)}
      </nav>
      <ButtonLink href={site.originalUrl} target="_blank" rel="noopener noreferrer" className="header__contact" arrow={false}>Imóveis ↗</ButtonLink>
      <details ref={menu} className="mobile-menu" onToggle={event => setOpen(event.currentTarget.open)}>
        <summary aria-label={open ? 'Fechar menu' : 'Abrir menu'}><span /><span /><span /></summary>
        <nav aria-label="Navegação mobile">
          {navigation.map(item => <Link key={item.label} href={resolveNavigationHref(item.href)} scroll aria-current={pathname === item.href || (pathname === '/' && item.href === '/#home-hero') ? 'page' : undefined} onClick={() => { if (menu.current) menu.current.open = false; }}>{item.label}</Link>)}
          <a href={site.originalUrl} target="_blank" rel="noopener noreferrer">Acesse nosso portal <span aria-hidden="true">↗</span></a>
        </nav>
      </details>
    </div>
  </header>;
}
