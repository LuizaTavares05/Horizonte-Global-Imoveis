import type { Metadata } from 'next';
import { HomeIntroScene } from '@/components/sections/home-intro-scene';
import { introConfig } from '@/lib/intro-config';

export const metadata: Metadata = {
  title: 'Prévia da cena de entrada | Horizonte Global',
  robots: { index: false, follow: false },
  alternates: { canonical: '/previa-intro' },
};

export default function IntroPreviewPage() {
  return <main id="conteudo" className="intro-scene-preview" aria-label="Prévia da cena de entrada da home">
    <link rel="preload" as="image" href={introConfig.image} />
    <HomeIntroScene />
  </main>;
}
