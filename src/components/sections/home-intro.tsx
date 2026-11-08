'use client';

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { HomeIntroScene } from './home-intro-scene';
import { useAmbientAudio } from '@/hooks/use-ambient-audio';
import { introConfig } from '@/lib/intro-config';
import { brandLogos } from '@/lib/site';
import { useCopy } from '@/i18n/copy';
import { useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { locales, localizedHref, type Locale } from '@/i18n/routing';

type Phase = 'boot' | 'entry' | 'transition' | 'complete';
const pendingLanguageKey = 'horizonte.intro.pending-language';
let pendingLanguage: Locale | null = null;

export function HomeIntro({ children }: { children: ReactNode }) {
  const { intro: copy, header: languageCopy } = useCopy();
  const locale = useLocale() as Locale;
  const router = useRouter();
  const [switchingLanguage, setSwitchingLanguage] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);
  const entryRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const contextRef = useRef<gsap.Context | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const breathRef = useRef<gsap.core.Tween | null>(null);
  const phaseRef = useRef<Phase>('boot');
  const readyRef = useRef(false);
  const finishRef = useRef<(focus?: boolean) => void>(() => {});
  const cameraRef = useRef({ scale: introConfig.zoom as number, x: 0, y: 0 });
  const [phase, setPhase] = useState<Phase>('boot');
  const [ready, setReady] = useState(false);
  const [imageError, setImageError] = useState(false);
  const sound = useAmbientAudio(() => {
    if (!readyRef.current || phaseRef.current === 'boot' || window.scrollY > 0) return false;
    const bounds = sceneRef.current?.getBoundingClientRect();
    return !!bounds && bounds.top <= 1 && bounds.bottom >= Math.min(innerHeight, window.visualViewport?.height ?? innerHeight) - 1;
  });

  useLayoutEffect(() => {
    const root = rootRef.current;
    const scene = sceneRef.current;
    const image = imageRef.current;
    const content = contentRef.current;
    const entry = entryRef.current;
    if (!root || !scene || !image || !content || !entry) return;
    const header = root.querySelector<HTMLElement>('.header');
    const heroItems = root.querySelectorAll<HTMLElement>('.hero__content > *');
    const heroBottom = root.querySelector<HTMLElement>('.hero__bottom');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let disposed = false;
    let locked = false;
    const saved = { htmlOverflow: document.documentElement.style.overflow, bodyOverflow: document.body.style.overflow, bodyPadding: document.body.style.paddingRight };
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    root.style.setProperty('--intro-scrollbar-width', `${scrollbarWidth}px`);
    const context = gsap.context(() => {}, root);
    contextRef.current = context;
    let enterAfterLoading = pendingLanguage === locale;
    try { enterAfterLoading ||= sessionStorage.getItem(pendingLanguageKey) === locale; } catch { /* In-memory intent works when storage is blocked. */ }
    const clearLanguageIntent = () => {
      if (pendingLanguage === locale) pendingLanguage = null;
      try { if (sessionStorage.getItem(pendingLanguageKey) === locale) sessionStorage.removeItem(pendingLanguageKey); } catch { /* Optional persistence. */ }
    };
    const unlock = () => {
      if (!locked) return;
      document.documentElement.style.overflow = saved.htmlOverflow;
      document.body.style.overflow = saved.bodyOverflow;
      document.body.style.paddingRight = saved.bodyPadding;
      locked = false;
    };
    const markSeen = () => { try { sessionStorage.setItem(introConfig.sessionKey, '1'); } catch { /* Storage may be restricted. */ } };
    const changePhase = (next: Phase) => { phaseRef.current = next; setPhase(next); };

    function fitScene() {
      const heroHeight = root!.querySelector<HTMLElement>('#home-hero')?.offsetHeight ?? window.innerHeight;
      root!.style.setProperty('--home-hero-height', `${heroHeight}px`);
      const width = scene!.clientWidth;
      const height = scene!.clientHeight;
      const cover = Math.max(width / introConfig.imageWidth, height / introConfig.imageHeight);
      const imageWidth = introConfig.imageWidth * cover;
      const imageHeight = introConfig.imageHeight * cover;
      const mobile = width <= 700;
      const left = (width - imageWidth) * (mobile ? introConfig.position.mobileX : introConfig.position.desktopX);
      const top = (height - imageHeight) * introConfig.position.y;
      const scale = parseFloat(getComputedStyle(root!).getPropertyValue('--zoom')) || introConfig.zoom;
      // One close-up photograph and a small push-in: no image swap or reframing.
      cameraRef.current = { scale, x: 0, y: 0 };
      gsap.set(image, { width: imageWidth, height: imageHeight, left, top, right: 'auto', bottom: 'auto' });
      if (phaseRef.current === 'complete' || reduced.matches) gsap.set(image, cameraRef.current);
    }

    function finish(focus = false) {
      clearLanguageIntent();
      breathRef.current?.kill();
      timelineRef.current?.kill();
      context.add(() => {
        gsap.set(image, { ...cameraRef.current, filter: 'blur(0px)', clearProps: 'willChange' });
        gsap.set(vignetteRef.current, { opacity: 1 });
        gsap.set(entry, { autoAlpha: 0, display: 'none' });
        gsap.set(content, { autoAlpha: 1 });
        gsap.set([header, ...heroItems, heroBottom].filter(Boolean), { autoAlpha: 1, y: 0 });
      });
      markSeen();
      changePhase('complete');
      unlock();
      if (focus) requestAnimationFrame(() => { if (!disposed) root!.querySelector<HTMLElement>('#hero-heading')?.focus({ preventScroll: true }); });
    }
    finishRef.current = finish;
    fitScene();
    let seen = false;
    try { seen = sessionStorage.getItem(introConfig.sessionKey) === '1'; } catch { /* Continue without persistence. */ }
    // A direct section link (including from Contact) should reach its content
    // even when this is the visitor's first landing-page visit.
    let section: HTMLElement | null = null;
    try { section = document.getElementById(decodeURIComponent(window.location.hash.slice(1))); } catch { /* Ignore malformed URL fragments. */ }
    const sectionEntry = section && section.id !== 'home-hero' ? section : null;
    if (seen || sectionEntry) {
      finish();
      if (sectionEntry) requestAnimationFrame(() => { if (!disposed) sectionEntry.scrollIntoView({ behavior: 'instant' }); });
    }
    else {
      // Reserve space inside the content, rather than a painted root gutter.
      // The fixed photograph keeps covering the complete viewport throughout.
      const padding = parseFloat(getComputedStyle(document.body).paddingRight) || 0;
      document.body.style.paddingRight = `${padding + scrollbarWidth}px`;
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      locked = true;
      window.scrollTo({ top: 0, behavior: 'instant' });
      context.add(() => {
        gsap.set(image, reduced.matches ? cameraRef.current : { scale: 1, x: 0, y: 0 });
        gsap.set(image, { filter: `blur(${introConfig.initialBlur}px)` });
        gsap.set([header, ...heroItems, heroBottom].filter(Boolean), { autoAlpha: 0 });
      });
      changePhase('entry');
    }

    const photo = new Image();
    photo.onload = () => {
      // No minimum timer: settle the actual image and requested fonts first.
      void Promise.all([photo.decode().catch(() => {}), document.fonts.ready]).then(() => {
        if (disposed) return;
        readyRef.current = true;
        setReady(true);
        if (enterAfterLoading && phaseRef.current === 'entry') { clearLanguageIntent(); playEntry(); return; }
        if (phaseRef.current !== 'entry' || reduced.matches) return;
        context.add(() => {
          breathRef.current = gsap.fromTo(image, { scale: introConfig.breathScale, willChange: 'transform' }, { scale: 1, duration: introConfig.timing.breath, ease: 'sine.out', onComplete: () => gsap.set(image, { clearProps: 'willChange' }) });
        });
      });
    };
    photo.onerror = () => { if (!disposed) { setImageError(true); if (enterAfterLoading) finish(true); } };
    photo.src = introConfig.image;
    const resize = () => { fitScene(); if (phaseRef.current === 'transition') finish(true); };
    const heroObserver = new ResizeObserver(resize);
    const hero = root.querySelector<HTMLElement>('#home-hero');
    if (hero) heroObserver.observe(hero);
    const preferenceChange = () => {
      if (!reduced.matches) return;
      breathRef.current?.kill();
      if (phaseRef.current === 'transition') finish(true);
      else gsap.set(image, { ...cameraRef.current, clearProps: 'willChange' });
    };
    const keyboard = (event: KeyboardEvent) => {
      if (phaseRef.current === 'complete') return;
      if (event.key === 'Escape') { event.preventDefault(); sound.setMuted(true); finish(true); return; }
      if (event.key !== 'Tab') return;
      if (phaseRef.current === 'transition') { event.preventDefault(); return; }
      const controls = [...entry.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && (!entry.contains(document.activeElement) || document.activeElement === first)) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && (!entry.contains(document.activeElement) || document.activeElement === last)) { event.preventDefault(); first?.focus(); }
    };
    window.addEventListener('resize', resize);
    reduced.addEventListener('change', preferenceChange);
    document.addEventListener('keydown', keyboard);
    return () => {
      disposed = true;
      readyRef.current = false;
      photo.onload = null;
      photo.onerror = null;
      breathRef.current?.kill();
      timelineRef.current?.kill();
      context.revert();
      contextRef.current = null;
      finishRef.current = () => {};
      unlock();
      root.style.removeProperty('--intro-scrollbar-width');
      root.style.removeProperty('--home-hero-height');
      heroObserver.disconnect();
      window.removeEventListener('resize', resize);
      reduced.removeEventListener('change', preferenceChange);
      document.removeEventListener('keydown', keyboard);
    };
  }, [sound.setMuted, locale]);

  function enter(language: Locale) {
    if (phaseRef.current !== 'entry' || switchingLanguage || (!readyRef.current && !imageError)) return;
    if (language === locale) { playEntry(); return; }
    pendingLanguage = language;
    try { sessionStorage.setItem(pendingLanguageKey, language); } catch { /* Keep the language intent in memory. */ }
    setSwitchingLanguage(true);
    router.replace(localizedHref(language, '/') + window.location.search + window.location.hash, { scroll: false });
  }

  function playEntry() {
    if (phaseRef.current !== 'entry') return;
    if (imageError) { finishRef.current(true); return; }
    if (!readyRef.current) return;
    sound.start();
    breathRef.current?.kill();
    phaseRef.current = 'transition';
    setPhase('transition');
    try { sessionStorage.setItem(introConfig.sessionKey, '1'); } catch { /* Optional persistence. */ }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = rootRef.current;
    if (!root) { finishRef.current(true); return; }
    const header = root.querySelector('.header');
    const items = root.querySelectorAll('.hero__content > *');
    const bottom = root.querySelector('.hero__bottom');
    contextRef.current?.add(() => {
      const timeline = gsap.timeline({ onComplete: () => finishRef.current(true) });
      timelineRef.current = timeline;
      timeline.set(contentRef.current, { autoAlpha: 1 }, 0);
      if (reduced) {
        timeline.to(entryRef.current, { autoAlpha: 0, duration: 0.2 }, 0)
          .set(entryRef.current, { display: 'none' })
          .set(imageRef.current, cameraRef.current, 0)
          .set(imageRef.current, { filter: 'blur(0px)' }, 0)
          .to(vignetteRef.current, { opacity: 1, duration: 0.3 }, 0)
          .to([header, ...items, bottom].filter(Boolean), { autoAlpha: 1, duration: 0.3 }, 0.2);
        return;
      }
      const zoomStart = introConfig.timing.exit - introConfig.timing.overlap;
      const zoomEnd = zoomStart + introConfig.timing.zoom;
      timeline.set(imageRef.current, { willChange: 'transform', filter: `blur(${introConfig.initialBlur}px)` }, 0)
        .to(entryRef.current, { autoAlpha: 0, y: -16, duration: introConfig.timing.exit, ease: 'power2.in' }, 0)
        .set(entryRef.current, { display: 'none' }, introConfig.timing.exit)
        .to(imageRef.current, { ...cameraRef.current, duration: introConfig.timing.zoom, ease: 'power3.inOut' }, zoomStart)
        .to(imageRef.current, { filter: 'blur(0px)', duration: introConfig.timing.zoom, ease: 'power2.inOut' }, zoomStart)
        .to(vignetteRef.current, { opacity: 1, duration: introConfig.timing.zoom, ease: 'power3.inOut' }, zoomStart)
        .fromTo(header, { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, duration: introConfig.timing.header }, zoomEnd - 0.5)
        .fromTo(items, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, stagger: introConfig.timing.stagger, duration: introConfig.timing.hero, ease: 'power2.out' }, zoomEnd - 0.2)
        .to(bottom, { autoAlpha: 1, duration: 0.4 }, zoomEnd);
    });
  }

  return <div ref={rootRef} className="home-experience" data-intro-phase={phase} data-intro-ready={ready || imageError} style={{ '--zoom': introConfig.zoom, '--intro-initial-blur': `${introConfig.initialBlur}px` } as CSSProperties}>
    <link rel="preload" as="image" href={introConfig.image} />
    <HomeIntroScene sceneRef={sceneRef} imageRef={imageRef} vignetteRef={vignetteRef} />
    <div ref={entryRef} className="home-intro-entry" role={phase === 'entry' || phase === 'transition' ? 'dialog' : undefined} aria-modal={phase === 'entry' || phase === 'transition' ? true : undefined} aria-label={languageCopy.language} aria-hidden={phase === 'complete'}>
      <div className="home-intro-entry__panel">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="home-intro-entry__logo" src={brandLogos.dark} width="2720" height="1814" alt="Horizonte Global Imóveis" />
        <div className="home-intro-entry__languages" aria-label={languageCopy.language}>
          {locales.map(language => <button key={language} type="button" lang={language} aria-label={language === 'pt-BR' ? languageCopy.br : language === 'pt-PT' ? languageCopy.pt : languageCopy.en} className="button button--primary" disabled={(!ready && !imageError) || phase === 'transition' || switchingLanguage} aria-busy={(!ready && !imageError) || switchingLanguage} onClick={() => enter(language)}>{language === 'pt-BR' ? 'BR' : language === 'pt-PT' ? 'PT' : 'EN'}</button>)}
        </div>
      </div>
    </div>
    <div ref={contentRef} className="home-experience__content" inert={phase === 'entry' || phase === 'transition'}>{children}</div>
    <audio ref={sound.audioRef} src={introConfig.audio} preload="none" loop />
    {phase === 'complete' && <div className="intro-sound-control"><button type="button" className="intro-sound-control__button" disabled={!ready} aria-pressed={!sound.muted} aria-label={sound.muted ? copy.soundOn : copy.soundOff} title={sound.muted ? copy.soundOn : sound.playing ? copy.soundOff : copy.soundPaused} onClick={() => { if (sound.muted) window.scrollTo({ top: 0, behavior: 'instant' }); sound.setMuted(!sound.muted); }}><SoundIcon active={sound.playing} /></button><span role="status" className="intro-sound-control__status">{sound.error ? copy.soundError : sound.loading ? copy.soundLoading : ''}</span></div>}
    <noscript><style>{`.home-experience__content{opacity:1!important;visibility:visible!important}.home-intro-entry{display:none!important}.home-experience .home-intro-scene{position:absolute;height:100svh}.home-experience .home-intro-scene__image{transform:scale(${introConfig.zoom});filter:none!important}`}</style></noscript>
  </div>;
}

function SoundIcon({ active }: { active: boolean }) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />{active ? <path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /> : <path d="m16 9 6 6m0-6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />}</svg>;
}
