import { ButtonLink } from '@/components/ui/button-link';
import { Reveal } from '@/components/ui/reveal';
import { site } from '@/lib/site';

export function ContactCta() {
  return <section data-theme-trigger="dark" className="contact-cta section-space" aria-labelledby="contact-heading"><Reveal className="container"><p className="eyebrow">Seu próximo capítulo</p><h2 id="contact-heading">Todo novo horizonte<br />começa com você.</h2><p>Conte o que você imagina.<br />Vamos explorar as possibilidades juntos.</p><ButtonLink href={site.contact}>Vamos conversar</ButtonLink></Reveal></section>;
}
