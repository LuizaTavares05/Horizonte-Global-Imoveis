'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { introConfig } from '@/lib/intro-config';

export function useAmbientAudio(canPlay: () => boolean) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const allowedRef = useRef(canPlay);
  const mutedRef = useRef(true);
  const mountedRef = useRef(false);
  const pendingRef = useRef(false);
  const fadeRef = useRef<gsap.core.Tween | null>(null);
  const syncRef = useRef<() => void>(() => {});
  const [muted, updateMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  allowedRef.current = canPlay;

  const play = useCallback((duration: number) => {
    const audio = audioRef.current;
    if (!audio || mutedRef.current || document.visibilityState !== 'visible' || !allowedRef.current()) return;
    fadeRef.current?.kill();
    if (!audio.paused) { fadeRef.current = gsap.to(audio, { volume: introConfig.volume, duration, ease: 'sine.inOut' }); return; }
    if (pendingRef.current) return;
    pendingRef.current = true;
    audio.volume = 0;
    setLoading(true);
    setError(false);
    // Remain in the trusted click stack: do not await a fetch before play().
    void audio.play().then(() => {
      if (!mountedRef.current || mutedRef.current || document.visibilityState !== 'visible' || !allowedRef.current()) { audio.pause(); return; }
      fadeRef.current = gsap.to(audio, { volume: introConfig.volume, duration, ease: 'sine.inOut' });
    }).catch((reason: unknown) => {
      if (!mountedRef.current || (reason instanceof DOMException && reason.name === 'AbortError')) return;
      mutedRef.current = true;
      updateMuted(true);
      setError(true);
    }).finally(() => {
      pendingRef.current = false;
      if (!mountedRef.current) return;
      setLoading(false);
      if (!mutedRef.current && audio.paused && document.visibilityState === 'visible' && allowedRef.current()) syncRef.current();
    });
  }, []);

  const setMuted = useCallback((next: boolean) => {
    mutedRef.current = next;
    updateMuted(next);
    const audio = audioRef.current;
    if (!audio) return;
    fadeRef.current?.kill();
    if (next) {
      if (audio.paused) return;
      fadeRef.current = gsap.to(audio, { volume: 0, duration: introConfig.audioFadeToggle, ease: 'sine.inOut', onComplete: () => audio.pause() });
    } else play(introConfig.audioFadeToggle);
  }, [play]);

  const start = useCallback(() => { mutedRef.current = false; updateMuted(false); play(introConfig.audioFadeIn); }, [play]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    mountedRef.current = true;
    const onPlaying = () => { setPlaying(true); setLoading(false); };
    const onPause = () => setPlaying(false);
    const onError = () => { mutedRef.current = true; updateMuted(true); setLoading(false); setPlaying(false); setError(true); };
    const pause = () => { fadeRef.current?.kill(); audio.pause(); };
    const sync = () => {
      if (document.visibilityState !== 'visible' || !allowedRef.current()) { pause(); return; }
      if (mutedRef.current) return;
      if (audio.paused) play(introConfig.audioFadeToggle);
    };
    syncRef.current = sync;
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    window.addEventListener('pagehide', pause);
    document.addEventListener('visibilitychange', sync);
    return () => {
      mountedRef.current = false;
      syncRef.current = () => {};
      pause();
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      window.removeEventListener('pagehide', pause);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [play]);
  return { audioRef, start, setMuted, muted, playing, loading, error };
}
