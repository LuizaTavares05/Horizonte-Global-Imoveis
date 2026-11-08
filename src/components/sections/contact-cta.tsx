import { ButtonLink } from '@/components/ui/button-link';
import { Reveal } from '@/components/ui/reveal';
import { site } from '@/lib/site';
import { useCopy } from '@/i18n/copy';
import { Lines } from '@/components/ui/lines';

export function ContactCta() {
  const copy = useCopy();
  return <section data-theme-trigger="dark" className="contact-cta section-space" aria-labelledby="contact-heading"><Reveal className="container"><p className="eyebrow">{copy.cta.eyebrow}</p><h2 id="contact-heading"><Lines text={copy.cta.title} /></h2><p><Lines text={copy.cta.description} /></p><ButtonLink href={site.contact}>{copy.common.whatsapp}</ButtonLink></Reveal></section>;
}
