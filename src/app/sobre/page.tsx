import type { Metadata } from 'next';
import { Header } from '@/components/sections/header';
import { SiteFooter } from '@/components/sections/site-footer';
import { Reveal } from '@/components/ui/reveal';
import { ButtonLink } from '@/components/ui/button-link';
import { aboutContent } from '@/lib/content';
import { site } from '@/lib/site';
import { InternalTheme } from '@/components/theme/internal-theme';
import { MountainLandscape } from '@/components/decorative/mountain-landscape';

export const metadata: Metadata = { title: 'Sobre nós | Horizonte Global Imóveis', description: aboutContent.intro, alternates: { canonical: '/sobre' }, openGraph: { title: 'Sobre nós | Horizonte Global Imóveis', url: '/sobre', images: [{ url: aboutContent.team.src, width: 720, height: 1280, alt: aboutContent.team.alt }] } };

function AboutValueIcon({ name }: { name: 'care' | 'region' | 'security' }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name === 'care' && <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />}
    {name === 'region' && <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>}
    {name === 'security' && <><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z" /><path d="m8.5 11.5 2.5 2.5 4.5-5" /></>}
  </svg>;
}

export default function AboutPage() {
  return <InternalTheme variant="light"><Header solid /><main id="conteudo" className="inner-page about-page">
    <section className="internal-about-section internal-landscape-section" aria-labelledby="about-heading">
      <div className="about-company container internal-landscape-content">
      <div className="about-company__copy">
        <h1 id="about-heading">{aboutContent.title}</h1>
        <p className="about-company__lead">{aboutContent.lead}</p>
        <p className="about-company__description">{aboutContent.intro}</p>
        <ul className="about-company__values" aria-label="Nossa forma de trabalhar">{aboutContent.values.map(value => <li key={value.icon}><AboutValueIcon name={value.icon} /><span>{value.title}</span></li>)}</ul>
        <details className="about-history"><summary className="button button--primary">{aboutContent.historyLabel}<span className="about-history__toggle" aria-hidden="true">+</span></summary><div className="about-history__body editorial-copy">{aboutContent.story.map(paragraph => <p key={paragraph}>{paragraph}</p>)}<p>{aboutContent.motto}</p></div></details>
      </div>
      <figure className="about-team">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={aboutContent.team.src} width={aboutContent.team.width} height={aboutContent.team.height} alt={aboutContent.team.alt} fetchPriority="high" /></figure>
      </div>
      <MountainLandscape />
    </section>
    <section className="contact-cta section-space" aria-labelledby="about-contact-heading"><Reveal className="container"><p className="eyebrow">Contate-nos</p><h2 id="about-contact-heading">Planeje sua próxima<br />transação.</h2><ButtonLink href={site.contact}>Converse com a equipe</ButtonLink></Reveal></section>
  </main><SiteFooter /></InternalTheme>;
}
