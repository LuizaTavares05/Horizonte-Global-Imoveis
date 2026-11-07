export type PropertyPurpose = 'venda' | 'aluguel';

export interface Property {
  id: string;
  slug: string;
  title: string;
  region: string;
  location: string;
  category?: string;
  city?: string;
  neighborhood?: string;
  suites?: number;
  totalArea?: number;
  privateArea?: number;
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
