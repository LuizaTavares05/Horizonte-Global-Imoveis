import type { DevelopmentIconName } from '@/components/ui/development-icon';

// Five cards between the launch showcase and "O nosso jeito de ser".
// Titles and descriptions live in messages/*.json under developments.items.<id>.
// Photos: optimized *-card.webp files in public/images/condominios (originals kept in Git history).
export type DevelopmentId = 'granja-brasil' | 'vila-dom-carlo' | 'borgo-del-vino' | 'quinta-do-lago' | 'vale-do-barao';
const photo = (id: DevelopmentId, width: number, height: number) => ({ src: `/images/condominios/${id}-card.webp`, width, height });

export const developments: readonly { id: DevelopmentId; icon: DevelopmentIconName; image: { src: string; width: number; height: number } }[] = [
  { id: 'granja-brasil', icon: 'building', image: photo('granja-brasil', 760, 570) },
  { id: 'vila-dom-carlo', icon: 'investment', image: photo('vila-dom-carlo', 588, 381) },
  { id: 'borgo-del-vino', icon: 'land', image: photo('borgo-del-vino', 760, 428) },
  { id: 'quinta-do-lago', icon: 'estate', image: photo('quinta-do-lago', 577, 325) },
  { id: 'vale-do-barao', icon: 'nature', image: photo('vale-do-barao', 760, 427) },
];
