import { ButtonLink } from '@/components/ui/button-link';
import { Reveal } from '@/components/ui/reveal';

export function ContactCta() {
  return <section data-theme-trigger="dark" className="contact-cta section-space" aria-labelledby="contact-heading"><Reveal className="container"><p className="eyebrow">Seu próximo capítulo</p><h2 id="contact-heading">Todo novo horizonte<br />começa com você.</h2><p>Conte a sua história.<br />Nossa equipe está aqui para ouvir.</p><ButtonLink href="/contato#conteudo">Converse com a equipe</ButtonLink></Reveal></section>;
}
