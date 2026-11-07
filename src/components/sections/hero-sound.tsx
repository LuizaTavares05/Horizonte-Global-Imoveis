'use client';

import { useEffect, useRef, useState } from 'react';

export function HeroSound() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const enabledRef = useRef(false);
  const syncRef = useRef<() => void>(() => {});
  const [enabled, setEnabled] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    const hero = document.getElementById('home-hero');
    const photo = hero?.querySelector('picture img') as HTMLImageElement | null;
    if (!audio || !hero || !photo) return;

    let disposed = false;
    let pendingPlay = false;
    // This recording has a quiet opening; retain its original volume.
    audio.volume = 1;

    function mayPlay() {
      if (!enabledRef.current || document.visibilityState !== 'visible' || window.scrollY > 0) return false;
      if (!hero || !photo?.complete || !photo.naturalWidth) return false;
      const bounds = hero.getBoundingClientRect();
      // CSS already makes the photograph full-width. Comparing its fractional
      // width with rounded clientWidth can incorrectly block playback at zoom.
      const viewportHeight = Math.min(window.innerHeight, window.visualViewport?.height ?? window.innerHeight);
      return bounds.top <= 1 && bounds.bottom >= viewportHeight - 1;
    }

    function syncPlayback() {
      if (!audio || disposed) return;
      if (!mayPlay()) { audio.pause(); setLoading(false); return; }
      if (!audio.paused || pendingPlay) return;
      pendingPlay = true;
      setLoading(true);
      // Called synchronously from the explicit sound button to honor autoplay policies.
      void audio.play().then(() => {
        if (disposed || !mayPlay()) audio.pause();
      }).catch((reason: unknown) => {
        if (disposed || (reason instanceof DOMException && reason.name === 'AbortError')) return;
        enabledRef.current = false;
        setEnabled(false);
        setError(true);
      }).finally(() => {
        pendingPlay = false;
        if (disposed) return;
        setLoading(false);
        // A quick scroll/return can interrupt play() before its promise settles.
        if (enabledRef.current && mayPlay() && audio.paused) syncPlayback();
      });
    }

    const pause = () => audio.pause();
    syncRef.current = syncPlayback;
    window.addEventListener('scroll', syncPlayback, { passive: true });
    window.addEventListener('resize', syncPlayback);
    window.addEventListener('pagehide', pause);
    document.addEventListener('visibilitychange', syncPlayback);
    window.visualViewport?.addEventListener('resize', syncPlayback);
    photo.addEventListener('load', syncPlayback);
    const observer = new ResizeObserver(syncPlayback);
    observer.observe(hero);
    syncPlayback();

    return () => {
      disposed = true;
      syncRef.current = () => {};
      audio.pause();
      observer.disconnect();
      window.removeEventListener('scroll', syncPlayback);
      window.removeEventListener('resize', syncPlayback);
      window.removeEventListener('pagehide', pause);
      document.removeEventListener('visibilitychange', syncPlayback);
      window.visualViewport?.removeEventListener('resize', syncPlayback);
      photo.removeEventListener('load', syncPlayback);
    };
  }, []);

  function toggle() {
    const next = !enabledRef.current;
    enabledRef.current = next;
    setEnabled(next);
    setError(false);
    // The control is still visible after a small scroll. Bring the hero fully
    // into view before starting, while preserving this trusted user gesture.
    if (next) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    syncRef.current();
  }

  return <div className="hero-sound">
    <audio ref={audioRef} src="/audio/forest-birds.mp3" loop preload="none"
      onPlaying={() => { setLoading(false); setPlaying(true); }} onPause={() => setPlaying(false)}
      onError={() => { enabledRef.current = false; setEnabled(false); setPlaying(false); setError(true); }} />
    <button type="button" className="hero-sound__button" onClick={toggle} aria-pressed={enabled}
      aria-label={enabled ? 'Desativar som ambiente da serra' : 'Ativar som ambiente da serra'}>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />{playing ? <><path d="M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></> : <path d="m16 9 6 6m0-6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />}</svg>
      <span>{enabled ? (playing ? 'Som ativado' : loading ? 'Carregando som…' : 'Som em pausa') : 'Ativar som'}</span>
    </button>
    <span className="hero-sound__status" role="status">{error ? 'Não foi possível tocar o som. Tente ativar novamente.' : enabled && !playing && !loading ? 'Volte ao topo para ouvir o som ambiente.' : ''}</span>
  </div>;
}
