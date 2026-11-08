import { BrandValueIcon } from '@/components/ui/brand-value-icon';
import { Reveal } from '@/components/ui/reveal';
import { aboutContent } from '@/lib/content';

export function BrandAbout() {
  return <section id="sobre-nos" data-theme-trigger="light" className="sales-highlights brand-about section-space" aria-labelledby="about-heading">
      <div className="about-company container">
        <Reveal className="about-company__copy">
          <h2 id="about-heading">{aboutContent.title}</h2>
          <p className="about-company__lead">{aboutContent.lead}</p>
          <p className="about-company__description">{aboutContent.intro}</p>
          <ul className="about-company__values" aria-label="Nossa forma de trabalhar">{aboutContent.values.map(value => <li key={value.icon}><BrandValueIcon name={value.icon} /><span>{value.title}</span></li>)}</ul>
          <details className="about-history"><summary className="button button--primary">{aboutContent.historyLabel}<span className="about-history__toggle" aria-hidden="true">+</span></summary><div className="about-history__body editorial-copy">{aboutContent.story.map(paragraph => <p key={paragraph}>{paragraph}</p>)}<p>{aboutContent.motto}</p></div></details>
        </Reveal>
        <figure id="equipe" className="about-team">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={aboutContent.team.src} width={aboutContent.team.width} height={aboutContent.team.height} alt={aboutContent.team.alt} loading="lazy" /></figure>
      </div>
  </section>;
}
