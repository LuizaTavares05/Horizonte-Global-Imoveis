export type NewsletterSlide = {
  id: string;
  image: { src: string; alt: string; width: number; height: number; position?: string };
  caption?: string;
};

// Add or remove slides here. A single slide has no carousel controls.
export const newsletterSlides: readonly NewsletterSlide[] = [
  {
    id: 'locanda-itaipava',
    image: {
      src: '/images/locanda-itaipava.png',
      alt: 'Studios Locanda: novo lançamento no centro de Itaipava, em frente ao Horto. Studios e apartamentos de 30 a 50 m², vistas abertas e dois blocos.',
      width: 1122, height: 1402, position: 'center',
    },
  },
];
