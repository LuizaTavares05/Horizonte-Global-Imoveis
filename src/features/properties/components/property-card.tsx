import Link from 'next/link';
import { Arrow } from '@/components/ui/arrow';
import { formatPrice, propertyImage } from '../format';
import type { Property } from '../types';

export function PropertyCard({ property, headingLevel = 'h3' }: { property: Property; headingLevel?: 'h2' | 'h3' | 'h4' }) {
  const Heading = headingLevel;
  return <article className="property-card">
    <Link href={`/imoveis/${property.slug}`} className="property-card__link" aria-label={`${property.title} — imóvel demonstrativo`}>
      <div className="property-card__media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={propertyImage(property)} alt={property.imageAlt} width="640" height="440" loading="lazy" />
        <span className="property-card__tag">{property.purpose === 'venda' ? 'Venda' : 'Aluguel'} <span aria-hidden="true">·</span> Demo</span>
        <span className="property-card__open"><Arrow diagonal /></span>
      </div>
      <div className="property-card__body">
        <p className="property-card__location">{property.location}</p>
        <p className="property-card__reference">Ref.: {property.id}</p>
        <Heading className="property-card__title">{property.title}</Heading>
        <ul className="property-card__specs" aria-label="Características ilustrativas">
          <li>{property.area} m²</li><li>{property.bedrooms} quartos</li><li>{property.parking} vagas</li>
        </ul>
        <div className="property-card__price"><span>{formatPrice(property)}</span><small>Valor ilustrativo</small></div>
      </div>
    </Link>
  </article>;
}
