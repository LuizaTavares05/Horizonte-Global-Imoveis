import type { DevelopmentIconName } from '@/components/ui/development-icon';

// Five text cards between the launch showcase and "O nosso jeito de ser".
// Titles and descriptions live in messages/*.json under developments.items.<id>.
export const developments: readonly { id: 'granja-brasil' | 'wall-suites' | 'borgo-del-vino' | 'quinta-do-lago' | 'vale-do-barao'; icon: DevelopmentIconName }[] = [
  { id: 'granja-brasil', icon: 'building' },
  { id: 'wall-suites', icon: 'investment' },
  { id: 'borgo-del-vino', icon: 'land' },
  { id: 'quinta-do-lago', icon: 'estate' },
  { id: 'vale-do-barao', icon: 'nature' },
];
