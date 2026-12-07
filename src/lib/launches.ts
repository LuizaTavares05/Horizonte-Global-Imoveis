// Featured launch shown right after the hero, as a horizontal showcase.
// Structural data lives here; visitor-facing copy lives in messages/*.json under
// launches.* (all three locales). To feature another launch, replace this object
// and its copy. Images are the official files in public/images/alverde/.
const image = (file: string, width: number, height: number) => ({ src: `/images/alverde/${file}`, width, height });

export const featuredLaunch = {
  id: 'alverde',
  name: 'Alverde',
  signature: 'by Locanda',
  images: {
    hero: image('alverde_principal.webp', 1600, 1346),
    mall: image('mall.webp', 1562, 810),
    pool: image('psicina.webp', 1600, 617),
    spa: image('spa.webp', 1241, 645),
    gym: image('academia.webp', 1239, 646),
    restaurant: image('restaurante.webp', 1600, 946),
    laundry: image('lavanderia.webp', 1045, 975),
  },
  stats: [
    { id: 'units', value: '175' },
    { id: 'shops', value: '40' },
    { id: 'buildings', value: '2' },
  ],
  amenities: ['spa', 'gym', 'restaurant', 'laundry'],
  typologies: ['studios', 'apartment', 'shops'],
  nearby: [
    { name: 'Natuzzi Itaipava', minutes: 1 },
    { name: 'Parque Municipal Prefeito Paulo Rattes', minutes: 3 },
    { name: 'Bonjour Coffee & Tea', minutes: 3 },
    { name: 'Shopping Vilarejo', minutes: 4 },
    { name: 'Drogarias Pacheco', minutes: 5 },
    { name: 'Shopping Itaipava', minutes: 8 },
  ],
  mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Estrada União e Indústria, 9595, Itaipava, Petrópolis - RJ')}`,
} as const;

export type LaunchPanelId = 'intro' | 'numbers' | 'leisure' | 'mall' | 'units' | 'location';
export const launchPanels: readonly LaunchPanelId[] = ['intro', 'numbers', 'leisure', 'mall', 'units', 'location'];
