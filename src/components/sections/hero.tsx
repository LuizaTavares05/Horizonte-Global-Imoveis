import { ButtonLink } from '@/components/ui/button-link';
import { site } from '@/lib/site';
import { HeroSound } from './hero-sound';

export function Hero({ cinematic = false }: { cinematic?: boolean }) {
  return <section id="home-hero" data-theme-trigger="dark" className={`hero ${cinematic ? 'hero--cinematic' : ''}`} aria-labelledby="hero-heading">
    {!cinematic && <div className="hero__media" aria-hidden="true">
      <picture>
        <source type="image/webp" srcSet="/images/casa-serra-640.webp 640w, /images/casa-serra-960.webp 960w, /images/casa-serra-1672.webp 1672w" sizes="100vw" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/casa-serra-1672.webp" width="1672" height="941" alt="" fetchPriority="high" loading="eager" />
      </picture>
      <div className="hero__edge-blur" />
      <div className="hero__vignette" />
    </div>}
    {!cinematic && <HeroSound />}
    <div className="hero__content container">
      <p className="eyebrow">Um novo olhar para o seu próximo lugar</p>
      <h1 id="hero-heading" tabIndex={-1}>Seu novo horizonte<br />começa aqui.</h1>
      <p className="hero__description">Entre a serra e novas possibilidades.<br className="desktop-break" /> Encontre o imóvel que faz sentido para a sua vida.</p>
      <div className="hero__actions">
        <ButtonLink href={site.catalog} arrow={false}>Encontre seu imóvel</ButtonLink>
        <ButtonLink href={site.contact} variant="secondary" arrow={false}>Converse com a equipe</ButtonLink>
      </div>
    </div>
    <div className="hero__bottom container">
      <p>Petrópolis <span>·</span> Itaipava <span>·</span> Araras <span>·</span> Portugal</p>
      <a href="#imoveis-destaque" className="explore">Explore novos horizontes <span aria-hidden="true">↓</span></a>
    </div>
  </section>;
}
