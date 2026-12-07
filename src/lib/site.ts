const originalUrl = 'https://horizonteglobalnegocios.com.br';

// Brazil: current commercial portal (Loft). Portugal: Maicon's Century 21 page.
export const propertyDestinations = { brazil: originalUrl, portugal: 'https://maicon.century21.pt/' } as const;

// Public origin of this landing (canonical, sitemap, social cards). Set
// NEXT_PUBLIC_SITE_URL in the hosting when the definitive domain exists, e.g.
// https://www.exemplo.com.br, and redeploy. Invalid values fall back safely.
const fallbackUrl = 'https://horizonte-global-imoveis.vercel.app';
function publicOrigin(value: string | undefined) {
  try {
    const url = new URL(value ?? '');
    return url.protocol === 'https:' && url.pathname === '/' && !url.search && !url.hash ? url.origin : fallbackUrl;
  } catch { return fallbackUrl; }
}

export const site = {
  name: 'Horizonte Global',
  url: publicOrigin(process.env.NEXT_PUBLIC_SITE_URL),
  description: 'Imobiliária em Itaipava, Petrópolis: compra, venda e locação na Região Serrana, no Centro-Sul Fluminense e em Portugal. Conheça o lançamento Alverde.',
  originalUrl,
  contact: 'https://wa.me/5524993292162',
  catalog: `${originalUrl}/busca`,
} as const;

export const brandLogos = {
  dark: '/brand/logo-horizonte-global-fundo-escuro.svg',
  light: '/brand/logo-horizonte-global-fundo-claro.svg',
} as const;

// The brand lives here; commercial services remain on the original portal.
export const navigation = [
  { label: 'Home', href: '/#home-hero' },
  { label: 'Equipe', href: '/equipe' },
  { label: 'Contato', href: '/contato' },
  { label: 'Novidades', href: '/novidades' },
] as const;

export function resolveNavigationHref(href: string) {
  return href === '/contato' || href === '/equipe' || href === '/novidades' ? `${href}#conteudo` : href;
}
