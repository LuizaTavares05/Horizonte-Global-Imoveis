import { ButtonLink } from '@/components/ui/button-link';
import { site } from '@/lib/site';

export function Hero() {
  return <section id="home-hero" data-theme-trigger="dark" className="hero hero--cinematic" aria-labelledby="hero-heading">
    <div className="hero__content container">
      <p className="eyebrow">Pessoas. Confiança. Novos caminhos.</p>
      <h1 id="hero-heading" tabIndex={-1}>Seu novo horizonte<br />começa aqui.</h1>
      <p className="hero__description">Uma equipe próxima. Um olhar atento.<br className="desktop-break" /> Relações que abrem novos horizontes.</p>
      <div className="hero__actions">
        <ButtonLink href="#sobre-nos" arrow={false}>Conheça a Horizonte</ButtonLink>
        <ButtonLink href={site.originalUrl} target="_blank" rel="noopener noreferrer" variant="secondary" arrow={false}>Acesse nosso portal ↗</ButtonLink>
      </div>
    </div>
    <div className="hero__bottom container">
      <p>Petrópolis <span>·</span> Itaipava <span>·</span> Araras <span>·</span> Portugal</p>
    </div>
  </section>;
}
