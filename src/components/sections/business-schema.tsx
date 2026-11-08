import { company } from '@/lib/company';
import { seo } from '@/lib/seo';
import { site } from '@/lib/site';

export function BusinessSchema() {
  const organizationId = `${seo.origin}/#organization`;
  // Use the business identity shown on this page. No fictional staff, ratings or offers.
  // Keep the unconfirmed street address out of structured data until business review.
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': organizationId, name: 'Horizonte Global Imóveis', alternateName: site.name,
        url: seo.origin, logo: new URL('/brand/logo-horizonte-global-fundo-claro.svg', seo.origin).href,
        telephone: company.phone, email: company.email, description: site.description,
        contactPoint: { '@type': 'ContactPoint', telephone: company.phone, contactType: 'Atendimento', availableLanguage: 'pt-BR' } },
      { '@type': 'WebSite', '@id': `${seo.origin}/#website`, url: seo.origin, name: site.name, inLanguage: 'pt-BR', publisher: { '@id': organizationId } },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />;
}
