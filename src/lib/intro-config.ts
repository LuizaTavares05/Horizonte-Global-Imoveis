export const introConfig = {
  image: '/images/casa-serra-1672.webp', imageWidth: 1672, imageHeight: 941,
  audio: '/audio/forest-birds.mp3', sessionKey: 'serra_intro_seen', zoom: 1.08,
  // Keep breathScale in sync with intro.css; position with intro.css and sections.css.
  breathScale: 1.02,
  initialBlur: 14,
  position: { desktopX: 0.5, mobileX: 0.57, y: 0.55 },
  timing: { breath: 3, exit: 0.6, zoom: 2.4, overlap: 0.3, header: 0.5, hero: 0.55, stagger: 0.08 },
  // The supplied recording is quiet; preserve the audible level selected earlier.
  volume: 1, audioFadeIn: 2.5, audioFadeToggle: 0.6,
} as const;
