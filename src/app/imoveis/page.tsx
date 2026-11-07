import type { Metadata } from 'next';
import { Header } from '@/components/sections/header';
import { SiteFooter } from '@/components/sections/site-footer';
import { DemoNotice } from '@/components/ui/demo-notice';
import { PropertyCatalog } from '@/features/properties/components/property-catalog';
import { getProperties } from '@/features/properties/data/repository';

export const metadata: Metadata = { title: 'Seleção de imóveis | Horizonte Global', description: 'Explore o catálogo demonstrativo da Horizonte Global. Imóveis e valores fictícios.', alternates: { canonical: '/imoveis' }, openGraph: { title: 'Seleção demonstrativa de imóveis', url: '/imoveis' } };

export default async function PropertiesPage({ searchParams }: { searchParams: Promise<{ finalidade?: string }> }) {
  const properties = await getProperties();
  const { finalidade } = await searchParams;
  const initialPurpose = finalidade === 'venda' || finalidade === 'aluguel' ? finalidade : 'todos';
  return <><Header solid /><main id="conteudo" className="inner-page catalog-page container"><p className="eyebrow">Seu próximo horizonte</p><h1>Um lugar para<br />cada possibilidade.</h1><DemoNotice /><PropertyCatalog key={initialPurpose} properties={properties} initialPurpose={initialPurpose} /></main><SiteFooter /></>;
}
