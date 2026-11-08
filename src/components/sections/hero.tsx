import { ButtonLink } from '@/components/ui/button-link';
import { site } from '@/lib/site';

export function Hero() {
  return <section id="home-hero" data-theme-trigger="dark" className="hero hero--cinematic" aria-labelledby="hero-heading">
    <div className="hero__content container">
      <p className="eyebrow">Horizonte Global · Imobiliária em Petrópolis e Itaipava</p>
      <h1 id="hero-heading" tabIndex={-1}>Seu novo horizonte<br />começa aqui.</h1>
      <p className="hero__description">Comprar, vender ou alugar um imóvel na serra.<br className="desktop-break" /> Conte com uma equipe que conhece a região e escuta você.</p>
      <div className="hero__actions">
        <ButtonLink href="/contato#conteudo" arrow={false}>Converse com a equipe</ButtonLink>
        <ButtonLink href={site.catalog} target="_blank" rel="noopener noreferrer" variant="secondary" arrow={false}>Encontre seu imóvel ↗</ButtonLink>
      </div>
    </div>
    <div className="hero__bottom container">
      <p>Petrópolis <span>·</span> Itaipava <span>·</span> Araras <span>·</span> Portugal</p>
    </div>
  </section>;
}
