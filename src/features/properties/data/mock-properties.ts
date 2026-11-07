import type { Property } from '../types';

export const mockProperties: readonly Property[] = [
  {
    id: 'demo-01', slug: 'refugio-entre-montanhas', title: 'Refúgio entre montanhas',
    category: 'Casa', city: 'Petrópolis', neighborhood: 'Itaipava', suites: 3, totalArea: 600, privateArea: 320,
    region: 'Itaipava', location: 'Itaipava · Petrópolis, RJ', purpose: 'venda',
    price: 2850000, currency: 'BRL', area: 320, bedrooms: 4, bathrooms: 5, parking: 3,
    image: '/images/casa-serra', imageAlt: 'Imagem ilustrativa de casa com piscina e vista para montanhas',
    description: 'Uma ideia de morar em sintonia com a paisagem. Neste exemplo de imóvel, ambientes integrados, luz natural e espaços ao ar livre dão o tom de uma vida com mais tempo e tranquilidade.',
    highlights: ['Vista para a serra', 'Piscina e área externa', 'Ambientes integrados'], featured: true, isDemo: true,
  },
  {
    id: 'demo-02', slug: 'casa-jardim', title: 'Uma casa aberta ao jardim',
    category: 'Casa', city: 'Petrópolis', neighborhood: 'Araras', suites: 2, totalArea: 450, privateArea: 260,
    region: 'Araras', location: 'Araras · Petrópolis, RJ', purpose: 'venda',
    price: 1950000, currency: 'BRL', area: 260, bedrooms: 3, bathrooms: 4, parking: 2,
    image: '/images/properties/casa-jardim', imageAlt: 'Fotografia ilustrativa de residência contemporânea com jardim e piscina',
    description: 'Arquitetura, verde e convivência. Uma composição demonstrativa de imóvel com áreas sociais abertas para o jardim e espaços pensados para receber.',
    highlights: ['Jardim privativo', 'Área de convivência', 'Luz natural'], featured: true, isDemo: true,
  },
  {
    id: 'demo-03', slug: 'linhas-contemporaneas', title: 'Linhas contemporâneas',
    category: 'Casa', city: 'Petrópolis', suites: 1, totalArea: 350, privateArea: 210,
    region: 'Petrópolis', location: 'Petrópolis · RJ', purpose: 'aluguel',
    price: 8500, currency: 'BRL', area: 210, bedrooms: 3, bathrooms: 3, parking: 2,
    image: '/images/properties/casa-contemporanea', imageAlt: 'Fotografia ilustrativa de arquitetura e espaços residenciais contemporâneos',
    description: 'Um exemplo de locação que combina espaços abertos, materiais naturais e uma rotina prática. Conteúdo fictício para avaliar a apresentação do catálogo.',
    highlights: ['Planta integrada', 'Materiais naturais', 'Espaço para trabalhar'], featured: true, isDemo: true,
  },
  {
    id: 'demo-04', slug: 'novos-horizontes-portugal', title: 'Novos horizontes em Portugal',
    category: 'Casa', suites: 2, totalArea: 400, privateArea: 240,
    region: 'Portugal', location: 'Portugal · Localização ilustrativa', purpose: 'venda',
    price: 780000, currency: 'EUR', area: 240, bedrooms: 4, bathrooms: 4, parking: 2,
    image: '/images/properties/casa-refugio', imageAlt: 'Fotografia ilustrativa de casa com espaços amplos e área externa',
    description: 'Uma possibilidade imaginada para quem pensa em uma nova etapa fora do Brasil. Fotografia, localização, características e valor são apenas demonstrativos.',
    highlights: ['Área externa', 'Espaços amplos', 'Nova possibilidade de morar'], featured: true, isDemo: true,
  },
  {
    id: 'demo-05', slug: 'aconchego-na-serra', title: 'Aconchego na serra',
    category: 'Casa', city: 'Petrópolis', neighborhood: 'Itaipava', suites: 1, totalArea: 300, privateArea: 180,
    region: 'Itaipava', location: 'Itaipava · Petrópolis, RJ', purpose: 'aluguel',
    price: 6200, currency: 'BRL', area: 180, bedrooms: 3, bathrooms: 3, parking: 2,
    image: '/images/properties/interior', imageAlt: 'Fotografia ilustrativa de sala de estar iluminada com materiais naturais',
    description: 'Um ambiente para desacelerar. Este exemplo de locação apresenta uma proposta acolhedora, com interiores luminosos e espaços de convivência.',
    highlights: ['Interiores acolhedores', 'Sala ampla', 'Iluminação natural'], featured: true, isDemo: true,
  },
];
