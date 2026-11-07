export const site = {
  name: 'Horizonte Global Imóveis',
  url: 'https://horizonteglobalnegocios.com.br',
  description: 'Imóveis em Petrópolis, Itaipava e Araras, além de oportunidades em Portugal. Encontre seu próximo horizonte com atendimento personalizado.',
  contact: 'https://wa.me/5524993292162',
  catalog: '/imoveis',
} as const;

export const brandLogos = {
  dark: '/brand/logo-horizonte-global-fundo-escuro.svg',
  light: '/brand/logo-horizonte-global-fundo-claro.svg',
} as const;

// Main navigation uses local routes; the property catalog remains demonstrative.
export const navigation = [
  { label: 'Home', href: '/' },
  { label: 'Sobre nós', href: '/sobre' },
  { label: 'Buscar imóvel', href: site.catalog },
  { label: 'Anunciar imóvel', href: '/anuncie' },
  { label: 'Contato', href: '/contato' },
] as const;

export function resolveNavigationHref(href: string) {
  return href === site.catalog || href === '/contato' ? `${href}#conteudo` : href;
}
