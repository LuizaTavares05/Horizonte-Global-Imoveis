import type { Metadata } from 'next';
import { Header } from '@/components/sections/header';
import { SiteFooter } from '@/components/sections/site-footer';
import { Reveal } from '@/components/ui/reveal';
import { ButtonLink } from '@/components/ui/button-link';
import { aboutContent } from '@/lib/content';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'Sobre nós | Horizonte Global Imóveis', description: aboutContent.intro, alternates: { canonical: '/sobre' }, openGraph: { title: 'Sobre nós | Horizonte Global Imóveis', url: '/sobre', images: [{ url: aboutContent.team.src, width: 720, height: 1280, alt: aboutContent.team.alt }] } };

export default function AboutPage() {
  return <><Header solid /><main id="conteudo" className="inner-page about-page">
    <section className="about-company container" aria-labelledby="about-heading">
      <div className="about-company__copy"><p className="eyebrow">{aboutContent.eyebrow}</p><h1 id="about-heading">{aboutContent.title}</h1><p className="about-company__lead">{aboutContent.intro}</p><div className="editorial-copy">{aboutContent.story.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div><p className="about-company__motto">{aboutContent.motto}</p></div>
      <figure className="about-team">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={aboutContent.team.src} width={aboutContent.team.width} height={aboutContent.team.height} alt={aboutContent.team.alt} fetchPriority="high" /><figcaption>Equipe Horizonte Global Imóveis</figcaption></figure>
    </section>
    <section className="contact-cta section-space" aria-labelledby="about-contact-heading"><Reveal className="container"><p className="eyebrow">Contate-nos</p><h2 id="about-contact-heading">Planeje sua próxima<br />transação.</h2><ButtonLink href={site.contact}>Converse com a equipe</ButtonLink></Reveal></section>
  </main><SiteFooter /></>;
}
