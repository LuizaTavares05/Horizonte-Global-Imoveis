import { site } from './site';

// Real team profiles. Portraits are optimized WebP files in public/images/team
// (see docs/team-page.md). Visitor-facing role and biography live in
// messages/*.json under team.members.<id>.
export const teamMembers = [
  {
    id: 'maicon-goncalves', name: 'Maicon Gonçalves', image: '/images/team/maicon-goncalves.webp',
    // Only this card shows contact buttons. CONFIRMAR: troque pelos canais
    // pessoais do Maicon, se forem diferentes dos canais oficiais da empresa.
    contacts: {
      instagram: 'https://www.instagram.com/horizonteglobalimoveis/',
      whatsapp: site.contact,
    },
  },
  { id: 'eduardo-tavares', name: 'Eduardo Tavares', image: '/images/team/eduardo-tavares.webp' },
  { id: 'luiza-tavares', name: 'Luiza Tavares', image: '/images/team/luiza-tavares.webp' },
  { id: 'juliano-henrique', name: 'Juliano Henrique', image: '/images/team/juliano-henrique.webp' },
  { id: 'matheus-braga', name: 'Matheus Braga', image: '/images/team/matheus-braga.webp' },
  { id: 'bruna-rodrigues', name: 'Bruna Rodrigues', image: '/images/team/bruna-rodrigues.webp' },
  { id: 'paula-letiere', name: 'Paula Letiere', image: '/images/team/paula-letiere.webp' },
  { id: 'juliana-cogliatti', name: 'Juliana Cogliatti', image: '/images/team/juliana-cogliatti.webp' },
  { id: 'anderson-silva', name: 'Anderson Silva', image: '/images/team/anderson-silva.webp' },
  { id: 'karine-planz', name: 'Karine Planz', image: '/images/team/karine-planz.webp' },
] as const;

export type TeamMemberId = typeof teamMembers[number]['id'];
