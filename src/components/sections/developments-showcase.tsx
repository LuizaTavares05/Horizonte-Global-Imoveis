import { Arrow } from '@/components/ui/arrow';
import { Reveal } from '@/components/ui/reveal';
import { DevelopmentIcon } from '@/components/ui/development-icon';
import { useCopy } from '@/i18n/copy';
import { developments } from '@/lib/developments';
import { propertyDestinations } from '@/lib/site';

// Five clickable text cards (icon, name, description). Each opens the Brazil
// property portal, the same destination as the header's "Imóveis Brasil" button.
export function DevelopmentsShowcase() {
  const copy = useCopy().developments;
  return <section id="empreendimentos" data-theme-trigger="dark" className="developments section-space" aria-labelledby="developments-heading">
    <div className="container developments__container">
      <Reveal><div className="section-heading developments__heading"><h2 id="developments-heading" className="eyebrow">{copy.eyebrow}</h2></div></Reveal>
      <ul className="developments__grid" aria-label={copy.label}>
        {developments.map((item, index) => <li key={item.id}>
          <Reveal className="development-card-reveal" delay={index * 70}>
            <a className="development-card" href={propertyDestinations.brazil} target="_blank" rel="noopener noreferrer" aria-label={`${copy.items[item.id].title}: ${copy.items[item.id].description} ${copy.cta} (${copy.newTab})`}>
              <span className="development-card__icon"><DevelopmentIcon name={item.icon} /></span>
              <h3>{copy.items[item.id].title}</h3>
              <p>{copy.items[item.id].description}</p>
              <span className="development-card__more" aria-hidden="true">{copy.cta}<Arrow diagonal /></span>
            </a>
          </Reveal>
        </li>)}
      </ul>
    </div>
  </section>;
}
