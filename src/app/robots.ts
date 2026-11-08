import type { MetadataRoute } from 'next';
import { seo } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  // Allow crawlers to read page-level noindex, including on review builds.
  return { rules: { userAgent: '*', allow: '/' }, ...(seo.indexable ? { sitemap: `${seo.origin}/sitemap.xml` } : {}) };
}
