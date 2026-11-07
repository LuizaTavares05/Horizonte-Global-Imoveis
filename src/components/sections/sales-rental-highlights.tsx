import Link from 'next/link';
import { Arrow } from '@/components/ui/arrow';
import { DemoNotice } from '@/components/ui/demo-notice';
import { PropertyCard } from '@/features/properties/components/property-card';
import type { Property } from '@/features/properties/types';

export function SalesRentalHighlights({ properties }: { properties: readonly Property[] }) {
  const groups = [
    { purpose: 'venda', title: 'Destaques de venda', description: 'As melhores opções para quem quer comprar', link: 'Veja os imóveis à venda' },
    { purpose: 'aluguel', title: 'Destaques de aluguel', description: 'Sua nova casa está aqui', link: 'Veja os imóveis para alugar' },
  ] as const;

  return <section data-theme-trigger="light" className="sales-highlights section-space" aria-labelledby="sales-highlights-heading">
    <div className="container sales-highlights__content">
      <header className="sales-highlights__heading"><p className="eyebrow">Novas possibilidades para morar</p><h2 id="sales-highlights-heading">Destaques de venda<br />e aluguel.</h2><p>As melhores opções para quem quer comprar.<br />Sua nova casa está aqui.</p></header>
      <DemoNotice />
      {groups.map(group => <section className="highlight-group" key={group.purpose} aria-labelledby={`heading-${group.purpose}`}>
        <div className="highlight-group__heading"><div><h3 id={`heading-${group.purpose}`}>{group.title}</h3><p>{group.description}</p></div><Link href={`/imoveis?finalidade=${group.purpose}`} className="text-link">{group.link}<Arrow diagonal /></Link></div>
        <div className="highlight-grid">{properties.filter(property => property.purpose === group.purpose).slice(0, 2).map(property => <PropertyCard key={property.id} property={property} headingLevel="h4" />)}</div>
      </section>)}
    </div>
  </section>;
}
