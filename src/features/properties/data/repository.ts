import { mockProperties } from './mock-properties';
import type { Property } from '../types';

// Future Strapi integration belongs here. Components consume the domain model,
// never a CMS response. Keep tokens and media credentials on the server.
export async function getProperties(): Promise<readonly Property[]> {
  return mockProperties;
}

export async function getFeaturedProperties(): Promise<readonly Property[]> {
  return (await getProperties()).filter(property => property.featured);
}

export async function getProperty(slug: string): Promise<Property | undefined> {
  return (await getProperties()).find(property => property.slug === slug);
}
