export type PropertyPurpose = 'venda' | 'aluguel';

export interface Property {
  id: string;
  slug: string;
  title: string;
  region: string;
  location: string;
  purpose: PropertyPurpose;
  price: number;
  currency: 'BRL' | 'EUR';
  area: number;
  bedrooms: number;
  bathrooms: number;
  parking: number;
  image: string;
  imageAlt: string;
  description: string;
  highlights: string[];
  featured: boolean;
  isDemo: true;
}
