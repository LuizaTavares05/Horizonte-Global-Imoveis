import { company } from '@/lib/company';
import { seo } from '@/lib/seo';
import { site } from '@/lib/site';
import { useLocale } from 'next-intl';
import { useCopy } from '@/i18n/copy';

export function BusinessSchema() {
  const locale = useLocale();
  const copy = useCopy();
  const organizationId = `${seo.origin}/#organization`;
  // Use the business identity shown on this page. No fictional staff, ratings or offers.
  // Keep the unconfirmed street address out of structured data until business review.
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': organizationId, name: 'Horizonte Global Imóveis', alternateName: site.name,
        url: seo.origin, logo: new URL('/brand/logo-horizonte-global-fundo-claro.svg', seo.origin).href,
        sameAs: [
          'https://www.instagram.com/horizonteglobalimoveis/',
          'https://www.youtube.com/@HorizonteGlobalIm%C3%B3veis',
          'https://www.tiktok.com/@horizonteglobalimoveis',
        ],
        telephone: company.phone, email: company.email, description: copy.seo.homeDescription,
        contactPoint: { '@type': 'ContactPoint', telephone: company.phone, contactType: 'Atendimento', availableLanguage: 'pt-BR' } },
      { '@type': 'WebSite', '@id': `${seo.origin}/#website`, url: seo.origin, name: site.name, inLanguage: locale, publisher: { '@id': organizationId } },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />;
}
