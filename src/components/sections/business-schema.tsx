import { company } from '@/lib/company';
import { seo } from '@/lib/seo';
import { site } from '@/lib/site';
import { useLocale } from 'next-intl';
import { useCopy } from '@/i18n/copy';

export function BusinessSchema() {
  const locale = useLocale();
  const copy = useCopy();
  const organizationId = `${seo.origin}/#organization`;
  // Only facts shown on the site: no fictional ratings, prices or offers.
  // The street address stays out until the business confirms it (company.ts);
  // when confirmed, add a PostalAddress and keep it identical to Google Business Profile.
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'RealEstateAgent', '@id': organizationId,
        name: 'Horizonte Global Imóveis', alternateName: [site.name, company.legalDisplayName],
        url: seo.origin,
        logo: new URL('/brand/logo-horizonte-global-fundo-claro.svg', seo.origin).href,
        image: new URL('/images/casa-serra-1672.webp', seo.origin).href,
        description: copy.seo.homeDescription,
        telephone: company.phone, email: company.email,
        identifier: { '@type': 'PropertyValue', propertyID: 'CRECI', value: company.creci },
        areaServed: [
          { '@type': 'Place', name: 'Itaipava, Petrópolis - RJ' },
          { '@type': 'AdministrativeArea', name: 'Região Serrana do Rio de Janeiro' },
          { '@type': 'AdministrativeArea', name: 'Centro-Sul Fluminense' },
          { '@type': 'Country', name: 'Portugal' },
        ],
        knowsLanguage: ['pt-BR', 'pt-PT', 'en'],
        sameAs: [
          'https://www.instagram.com/horizonteglobalimoveis/',
          'https://www.youtube.com/@HorizonteGlobalIm%C3%B3veis',
          'https://www.tiktok.com/@horizonteglobalimoveis',
          site.originalUrl,
        ],
        contactPoint: { '@type': 'ContactPoint', telephone: company.phone, contactType: 'customer service', availableLanguage: ['Portuguese', 'English'] },
      },
      { '@type': 'WebSite', '@id': `${seo.origin}/#website`, url: seo.origin, name: site.name, inLanguage: locale, publisher: { '@id': organizationId } },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />;
}
