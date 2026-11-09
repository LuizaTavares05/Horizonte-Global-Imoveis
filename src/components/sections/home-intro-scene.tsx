import type { Ref } from 'react';
import { preload } from 'react-dom';
import { introConfig } from '@/lib/intro-config';

export function HomeIntroScene({ sceneRef, imageRef, vignetteRef }: {
  sceneRef?: Ref<HTMLDivElement>; imageRef?: Ref<HTMLDivElement>; vignetteRef?: Ref<HTMLDivElement>;
}) {
  preload(introConfig.image, { as: 'image', fetchPriority: 'high' });
  return <div ref={sceneRef} className="home-intro-scene" aria-hidden="true">
    <div ref={imageRef} className="home-intro-scene__image" style={{ backgroundImage: `url('${introConfig.image}')` }} />
    <div className="home-intro-scene__edge-blur" />
    <div ref={vignetteRef} className="home-intro-scene__vignette" />
  </div>;
}
