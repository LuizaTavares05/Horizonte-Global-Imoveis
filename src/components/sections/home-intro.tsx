'use client';

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { HomeIntroScene } from './home-intro-scene';
import { useAmbientAudio } from '@/hooks/use-ambient-audio';
import { introConfig } from '@/lib/intro-config';
import { useCopy } from '@/i18n/copy';

// Home hero photograph with a non-blocking reveal: the page and the hero copy are
// visible from the first paint (good for visitors and search engines). Once the
// photo is decoded it eases from a soft blur into focus with a slow push-in.
// The ambient sound is optional and only starts from the sound button.
export function HomeIntro({ children }: { children: ReactNode }) {
  const copy = useCopy().intro;
  const rootRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);
  const readyRef = useRef(false);
  const [ready, setReady] = useState(false);
  const sound = useAmbientAudio(() => {
    if (!readyRef.current || window.scrollY > 0) return false;
    const bounds = sceneRef.current?.getBoundingClientRect();
    return !!bounds && bounds.top <= 1 && bounds.bottom >= Math.min(innerHeight, window.visualViewport?.height ?? innerHeight) - 1;
  });

  useLayoutEffect(() => {
    const root = rootRef.current;
    const image = imageRef.current;
    if (!root || !image) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const context = gsap.context(() => {}, root);
    let disposed = false;

    // The photograph covers exactly the hero, whatever its final height.
    const fitScene = () => {
      const heroHeight = root.querySelector<HTMLElement>('#home-hero')?.offsetHeight ?? window.innerHeight;
      root.style.setProperty('--home-hero-height', `${heroHeight}px`);
    };
    fitScene();
    const heroObserver = new ResizeObserver(fitScene);
    const hero = root.querySelector<HTMLElement>('#home-hero');
    if (hero) heroObserver.observe(hero);

    const reveal = () => {
      if (disposed) return;
      readyRef.current = true;
      setReady(true);
      context.add(() => {
        const settle = () => { root.dataset.introSettled = 'true'; };
        if (reduced.matches) { gsap.set(image, { scale: introConfig.zoom }); settle(); return; }
        // Transform only (GPU-composited). The focus is the CSS cross-fade of the preview layer.
        gsap.fromTo(image,
          { scale: introConfig.startScale, force3D: true, willChange: 'transform' },
          { scale: introConfig.zoom, duration: introConfig.timing.zoom, ease: 'sine.inOut', clearProps: 'willChange', onComplete: settle });
      });
    };
    const photo = new Image();
    photo.onload = () => { void photo.decode().catch(() => {}).then(reveal); };
    photo.onerror = reveal;
    photo.src = introConfig.image;

    return () => {
      disposed = true;
      photo.onload = null;
      photo.onerror = null;
      heroObserver.disconnect();
      context.revert();
      root.style.removeProperty('--home-hero-height');
      delete root.dataset.introSettled;
    };
  }, []);

  return <div ref={rootRef} className="home-experience" data-intro-ready={ready} style={{ '--zoom': introConfig.zoom, '--intro-start-scale': introConfig.startScale, '--intro-focus': `${introConfig.timing.focus * 1000}ms` } as CSSProperties}>
    <HomeIntroScene sceneRef={sceneRef} imageRef={imageRef} vignetteRef={vignetteRef} />
    <div className="home-experience__content">{children}</div>
    <audio ref={sound.audioRef} src={introConfig.audio} preload="none" loop />
    <div className="intro-sound-control"><button type="button" className="intro-sound-control__button" disabled={!ready} aria-pressed={!sound.muted} aria-label={sound.muted ? copy.soundOn : copy.soundOff} title={sound.muted ? copy.soundOn : sound.playing ? copy.soundOff : copy.soundPaused} onClick={() => { if (sound.muted) window.scrollTo({ top: 0, behavior: 'instant' }); sound.setMuted(!sound.muted); }}><SoundIcon active={sound.playing} /></button><span role="status" className="intro-sound-control__status">{sound.error ? copy.soundError : sound.loading ? copy.soundLoading : ''}</span></div>
    <noscript><style>{`.home-experience .home-intro-scene__image{transform:scale(${introConfig.zoom})}.home-intro-scene__preview{display:none}.intro-sound-control{display:none}`}</style></noscript>
  </div>;
}

function SoundIcon({ active }: { active: boolean }) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />{active ? <path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /> : <path d="m16 9 6 6m0-6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />}</svg>;
}
