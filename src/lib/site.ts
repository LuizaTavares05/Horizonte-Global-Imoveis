const originalUrl = 'https://horizonteglobalnegocios.com.br';

// Brazil: current commercial portal (Loft). Portugal: Maicon's Century 21 page.
export const propertyDestinations = { brazil: originalUrl, portugal: 'https://maicon.century21.pt/' } as const;

export const site = {
  name: 'Horizonte Global',
  url: 'https://horizonte-global-imoveis.vercel.app',
  description: 'Conheça a Horizonte Global Imóveis, com atuação em Petrópolis, Itaipava e Araras. Atendimento próximo para comprar, vender ou alugar. Converse com a equipe.',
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
