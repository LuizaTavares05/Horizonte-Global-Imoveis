import type { Property } from './types';

export function formatPrice(property: Property) {
  const price = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: property.currency, maximumFractionDigits: 0 }).format(property.price);
  return property.purpose === 'aluguel' ? `${price} / mês` : price;
}

export function propertyImage(property: Property, size: 'small' | 'large' = 'small') {
  const width = property.image === '/images/casa-serra' ? (size === 'small' ? 640 : 1672) : (size === 'small' ? 640 : 1200);
  return `${property.image}-${width}.webp`;
}
