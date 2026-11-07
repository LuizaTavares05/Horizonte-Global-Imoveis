'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { brandLogos, navigation, site } from '@/lib/site';
import { ButtonLink } from '@/components/ui/button-link';
import { useHomeSurface } from '@/components/theme/home-theme';
import { useInternalTheme } from '@/components/theme/internal-theme';

export function Header({ solid = false }: { solid?: boolean }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const homeSurface = useHomeSurface();
  const internalSurface = useInternalTheme();
  const surface = internalSurface ? 'light' : homeSurface;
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
      <a href="/" className="brand" aria-label="Horizonte Global Imóveis — início">
        <span className="brand__artwork" aria-hidden="true">
          {/* Official transparent variants; their internal colors are unchanged. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brand__logo brand__logo--dark" src={brandLogos.dark} width="2720" height="1814" alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brand__logo brand__logo--light" src={brandLogos.light} width="2720" height="1814" alt="" />
        </span>
      </a>
      <nav className="desktop-nav" aria-label="Navegação principal">
        {navigation.map(item => <Link key={item.label} href={item.href === site.catalog || item.href === '/contato' ? `${item.href}#conteudo` : item.href} scroll aria-current={pathname === item.href ? 'page' : undefined}>{item.label}</Link>)}
      </nav>
      <ButtonLink href={site.contact} className="header__contact" arrow={false}>Fale com a gente</ButtonLink>
      <details ref={menu} className="mobile-menu" onToggle={event => setOpen(event.currentTarget.open)}>
        <summary aria-label={open ? 'Fechar menu' : 'Abrir menu'}><span /><span /><span /></summary>
        <nav aria-label="Navegação mobile">
          {navigation.map(item => <Link key={item.label} href={item.href === site.catalog || item.href === '/contato' ? `${item.href}#conteudo` : item.href} scroll aria-current={pathname === item.href ? 'page' : undefined} onClick={() => { if (menu.current) menu.current.open = false; }}>{item.label}</Link>)}
          <a href={site.contact}>Fale com a gente <span aria-hidden="true">↗</span></a>
        </nav>
      </details>
    </div>
  </header>;
}
