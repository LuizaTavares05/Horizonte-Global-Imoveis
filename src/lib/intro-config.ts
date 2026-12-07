export const introConfig = {
  image: '/images/casa-serra-1672.webp', imageWidth: 1672, imageHeight: 941,
  audio: '/audio/forest-birds.mp3',
  // Hero reveal: the blurred preview cross-fades into the sharp photo (focus) while
  // the photo pushes in from startScale to zoom. Only opacity and transform animate,
  // so it stays smooth on modest devices. Keep focus duration in sync with intro.css.
  zoom: 1.08, startScale: 1.02,
  position: { desktopX: 0.5, mobileX: 0.57, y: 0.55 },
  timing: { zoom: 3.2, focus: 1.8 },
  // The supplied recording is quiet; preserve the audible level selected earlier.
  volume: 1, audioFadeIn: 2.5, audioFadeToggle: 0.6,
} as const;
