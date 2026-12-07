import type { Ref } from 'react';
import { preload } from 'react-dom';
import type { CSSProperties } from 'react';
import { introConfig } from '@/lib/intro-config';
import { placeholderFor } from '@/lib/image-placeholders';

export function HomeIntroScene({ sceneRef, imageRef, vignetteRef }: {
  sceneRef?: Ref<HTMLDivElement>; imageRef?: Ref<HTMLDivElement>; vignetteRef?: Ref<HTMLDivElement>;
}) {
  preload(introConfig.image, { as: 'image', fetchPriority: 'high' });
  // The blurred preview is a sibling of the photo (not a child): the photo zooms,
  // the preview stays still, so its static blur is rasterized only once.
  return <div ref={sceneRef} className="home-intro-scene" aria-hidden="true" style={{ '--intro-placeholder': `url('${placeholderFor(introConfig.image)}')` } as CSSProperties}>
    <div ref={imageRef} className="home-intro-scene__image" style={{ backgroundImage: `url('${introConfig.image}')` }} />
    <div className="home-intro-scene__preview" />
    <div className="home-intro-scene__edge-blur" />
    <div ref={vignetteRef} className="home-intro-scene__vignette" />
  </div>;
}
