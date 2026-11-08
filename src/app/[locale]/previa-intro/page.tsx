import { initLocale, localeCopy, localizedMetadata, type LocaleProps } from '@/i18n/server';
import { HomeIntroScene } from '@/components/sections/home-intro-scene';
import { introConfig } from '@/lib/intro-config';

export async function generateMetadata({ params }: LocaleProps) { return { ...await localizedMetadata(params, 'preview', '/previa-intro'), robots: { index: false, follow: false } }; }

export default async function IntroPreviewPage({ params }: LocaleProps) {
  const copy = await localeCopy(await initLocale(params));
  return <main id="conteudo" className="intro-scene-preview" aria-label={copy.intro.preview}>
    <link rel="preload" as="image" href={introConfig.image} />
    <HomeIntroScene />
  </main>;
}
