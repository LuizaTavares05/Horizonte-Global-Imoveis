import type { MetadataRoute } from 'next';
import { publicPages, seo } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  // No synthetic lastModified: there is no reliable content update timestamp yet.
  return seo.indexable ? publicPages.map(path => ({ url: new URL(path, seo.origin).href })) : [];
}
