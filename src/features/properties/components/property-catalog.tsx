'use client';

import { useState } from 'react';
import { PropertyCard } from './property-card';
import type { Property } from '../types';

export function PropertyCatalog({ properties, initialPurpose = 'todos' }: { properties: readonly Property[]; initialPurpose?: 'todos' | 'venda' | 'aluguel' }) {
  const [purpose, setPurpose] = useState(initialPurpose);
  const [region, setRegion] = useState('todas');
  const filtered = properties.filter(property => (purpose === 'todos' || property.purpose === purpose) && (region === 'todas' || property.region === region));
  return <>
    <div className="catalog-filters"><div className="filter-pills" role="group" aria-label="Finalidade do imóvel">{([['todos', 'Todos'], ['venda', 'Comprar'], ['aluguel', 'Alugar']] as const).map(([value, label]) => <button type="button" key={value} aria-pressed={purpose === value} onClick={() => setPurpose(value)}>{label}</button>)}</div><label className="region-filter">Região<select value={region} onChange={event => setRegion(event.target.value)}><option value="todas">Todas as regiões</option>{[...new Set(properties.map(property => property.region))].map(value => <option key={value} value={value}>{value}</option>)}</select></label></div>
    <p className="catalog-count" role="status">{filtered.length} {filtered.length === 1 ? 'imóvel demonstrativo' : 'imóveis demonstrativos'}</p>
    {filtered.length ? <div className="property-grid">{filtered.map(property => <PropertyCard key={property.id} property={property} />)}</div> : <div className="empty-state"><h2>Novas possibilidades vêm por aí.</h2><p>Nenhum imóvel mock combina com estes filtros.</p><button className="button button--secondary" type="button" onClick={() => { setPurpose('todos'); setRegion('todas'); }}>Limpar filtros</button></div>}
  </>;
}
