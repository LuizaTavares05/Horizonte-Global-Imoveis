import Image from 'next/image';
import { BrandValueIcon } from '@/components/ui/brand-value-icon';
import { Reveal } from '@/components/ui/reveal';
import { aboutContent } from '@/lib/content';
import { placeholderFor } from '@/lib/image-placeholders';
import { useCopy } from '@/i18n/copy';
import { AboutPhotoFrame } from './about-photo-frame';

export function BrandAbout() {
  const copy = useCopy().about;
  return <section id="sobre-nos" data-theme-trigger="light" className="brand-about section-space" aria-labelledby="about-heading">
      <div className="about-company container">
        <Reveal className="about-company__copy">
          <h2 id="about-heading">{copy.title}</h2>
          <p className="about-company__lead">{copy.lead}</p>
          {copy.intro.split('\n\n').map(paragraph => <p key={paragraph} className="about-company__description">{paragraph}</p>)}
          <ul className="about-company__values" aria-label={copy.valuesLabel}>{aboutContent.values.map(value => <li key={value.icon}><BrandValueIcon name={value.icon} /><span>{copy[value.icon]}</span></li>)}</ul>
          <details className="about-history"><summary className="button button--primary">{copy.history}<span className="about-history__toggle" aria-hidden="true">+</span></summary><div className="about-history__body editorial-copy">{[copy.p1, copy.p2, copy.p3, copy.p4].map(paragraph => <p key={paragraph}>{paragraph}</p>)}<p>{copy.motto}</p></div></details>
        </Reveal>
        <AboutPhotoFrame><Image src={aboutContent.team.src} placeholder={placeholderFor(aboutContent.team.src) ? 'blur' : 'empty'} blurDataURL={placeholderFor(aboutContent.team.src)} width={aboutContent.team.width} height={aboutContent.team.height} alt={copy.teamAlt} sizes="(max-width: 700px) 90vw, 45vw" loading="lazy" /></AboutPhotoFrame>
      </div>
  </section>;
}
