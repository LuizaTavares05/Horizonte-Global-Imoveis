// Structural data only. All visitor-facing copy lives in messages/*.json.
export const aboutContent = {
  values: [{ icon: 'care' }, { icon: 'region' }, { icon: 'security' }],
  team: { src: '/images/equipe-horizonte-global.webp', width: 941, height: 1672 },
} as const;

export const brandContent = {
  pillars: [
    { id: 'escuta', number: '01', icon: 'care' },
    { id: 'regiao', number: '02', icon: 'region' },
    { id: 'clareza', number: '03', icon: 'security' },
    { id: 'presenca', number: '04', icon: 'care' },
  ],
} as const;
