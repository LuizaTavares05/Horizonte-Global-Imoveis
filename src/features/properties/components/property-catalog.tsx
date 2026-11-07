'use client';

import { useState, type FormEvent } from 'react';
import { PropertyCard } from './property-card';
import type { Property } from '../types';

type Filters = {
  purpose: 'todos' | 'venda' | 'aluguel'; query: string; region: string;
  bedrooms: number; currency: '' | 'BRL' | 'EUR'; minimum: string; maximum: string;
};
const emptyFilters: Filters = { purpose: 'todos', query: '', region: '', bedrooms: 0, currency: '', minimum: '', maximum: '' };

function SearchIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.8" /><path d="m15.5 15.5 5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>;
}

function ResetIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function PriceInput({ id, label, value, currency, onChange }: { id: string; label: string; value: string; currency: Filters['currency']; onChange: (value: string) => void }) {
  const [focused, setFocused] = useState(false);
  // Keep the original numeric input and unformatted filter value. Formatting is
  // presentation only: on focus the visitor edits the native number control.
  const formatted = !focused && currency && value !== '' && Number.isFinite(Number(value))
    ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(Number(value))
    : '';
  return <span className="search-filters__amount"><input id={id} aria-label={label} type="number" min="0" step="any" inputMode="decimal" placeholder={id === 'search-min' ? 'Mínimo' : 'Máximo'} value={value} data-formatted={!!formatted} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onChange={event => onChange(event.target.value)} />{formatted && <span className="search-filters__formatted" aria-hidden="true">{formatted}</span>}</span>;
}

export function PropertyCatalog({ properties, initialPurpose = 'todos' }: { properties: readonly Property[]; initialPurpose?: Filters['purpose'] }) {
  const [draft, setDraft] = useState<Filters>({ ...emptyFilters, purpose: initialPurpose });
  const [active, setActive] = useState<Filters>({ ...emptyFilters, purpose: initialPurpose });
  const [order, setOrder] = useState('padrao');
  const [error, setError] = useState('');
  const update = <K extends keyof Filters>(key: K, value: Filters[K]) => { setDraft(previous => ({ ...previous, [key]: value })); setError(''); };
  const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const filtered = properties.filter(property =>
    (active.purpose === 'todos' || property.purpose === active.purpose) &&
    (!active.query.trim() || normalize(`${property.id} ${property.title} ${property.location} ${property.city ?? ''} ${property.neighborhood ?? ''}`).includes(normalize(active.query.trim()))) &&
    (!active.region || property.region === active.region) &&
    property.bedrooms >= active.bedrooms &&
    (!active.currency || property.currency === active.currency) &&
    (active.minimum === '' || property.price >= Number(active.minimum)) &&
    (active.maximum === '' || property.price <= Number(active.maximum))
  );
  if (order === 'area') filtered.sort((a, b) => b.area - a.area);
  if (order === 'menor' && active.currency) filtered.sort((a, b) => a.price - b.price);
  if (order === 'maior' && active.currency) filtered.sort((a, b) => b.price - a.price);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft.minimum !== '' && draft.maximum !== '' && Number(draft.minimum) > Number(draft.maximum)) {
      setError('O valor mínimo não pode superar o valor máximo.'); return;
    }
    if ((draft.minimum || draft.maximum) && !draft.currency) {
      setError('Selecione uma moeda para pesquisar por valor.'); return;
    }
    setError(''); setActive({ ...draft }); setOrder('padrao');
  }
  function reset() { setDraft({ ...emptyFilters }); setActive({ ...emptyFilters }); setOrder('padrao'); setError(''); }

  return <div className="search-layout">
    <form className="search-filters" onSubmit={search} aria-labelledby="search-filter-heading">
      <header className="search-filters__heading"><div className="search-filters__intro"><h2 id="search-filter-heading" className="search-filters__eyebrow">Filtrar imóveis</h2></div></header>
      <div className="search-filters__purposes" role="group" aria-label="Finalidade do imóvel">{([['todos', 'Todos'], ['venda', 'Comprar'], ['aluguel', 'Alugar']] as const).map(([value, label]) => <button type="button" key={value} aria-pressed={draft.purpose === value} onClick={() => update('purpose', value)}>{label}</button>)}</div>
      <div className="catalog-filters">
        <label htmlFor="search-query">Nome, localização ou referência<span className="search-filters__input"><SearchIcon /><input id="search-query" type="search" placeholder="Nome, cidade, bairro ou código" value={draft.query} onChange={event => update('query', event.target.value)} /></span></label>
        <label htmlFor="search-region">Região<select id="search-region" value={draft.region} onChange={event => update('region', event.target.value)}><option value="">Todas as regiões</option>{[...new Set(properties.map(property => property.region))].map(region => <option key={region}>{region}</option>)}</select></label>
        <label htmlFor="search-bedrooms">Quartos<select id="search-bedrooms" value={draft.bedrooms} onChange={event => update('bedrooms', Number(event.target.value))}><option value="0">Qualquer quantidade</option>{[1, 2, 3, 4, 5].map(value => <option key={value} value={value}>{value} ou mais</option>)}</select></label>
        <fieldset className="search-filters__price"><legend>Faixa de valor</legend><div><PriceInput id="search-min" label="Valor mínimo" value={draft.minimum} currency={draft.currency} onChange={value => update('minimum', value)} /><PriceInput id="search-max" label="Valor máximo" value={draft.maximum} currency={draft.currency} onChange={value => update('maximum', value)} /></div></fieldset>
        <label htmlFor="search-currency">Moeda<select id="search-currency" value={draft.currency} onChange={event => update('currency', event.target.value as Filters['currency'])}><option value="">Todas as moedas</option><option value="BRL">Real (R$)</option><option value="EUR">Euro (€)</option></select></label>
      </div>
      {error && <p className="search-filters__error" role="alert">{error}</p>}
      <div className="search-filters__actions"><button type="button" className="search-filters__clear" onClick={reset}><ResetIcon /><span>Limpar filtros</span></button><button type="submit" className="search-filters__submit"><SearchIcon /><span>Buscar imóveis</span></button></div>
    </form>
    <section className="search-results" aria-label="Resultados da busca">
      <div className="search-results__toolbar"><p className="catalog-count" role="status">{filtered.length} de {properties.length} imóveis demonstrativos</p><label htmlFor="search-order">Ordenar por<select id="search-order" value={order} onChange={event => setOrder(event.target.value)}><option value="padrao">Seleção original</option><option value="area">Maior área</option><option value="menor" disabled={!active.currency}>Menor valor</option><option value="maior" disabled={!active.currency}>Maior valor</option></select></label></div>
      {filtered.length ? <div className="property-grid">{filtered.map(property => <PropertyCard key={property.id} property={property} headingLevel="h2" />)}</div> : <div className="empty-state"><h2>Novas possibilidades vêm por aí.</h2><p>Nenhum imóvel demonstrativo combina com estes filtros.</p><button className="button button--secondary" type="button" onClick={reset}>Limpar filtros</button></div>}
    </section>
  </div>;
}
