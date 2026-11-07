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

// About and catalog are local mock experiences; other destinations remain existing.
export const navigation = [
  { label: 'Home', href: '/' },
  { label: 'Sobre nós', href: '/sobre' },
  { label: 'Buscar imóvel', href: site.catalog },
  { label: 'Anunciar imóvel', href: `${site.url}/anuncie` },
  { label: 'Contato', href: `${site.url}/contato` },
] as const;
