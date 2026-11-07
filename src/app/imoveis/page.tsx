import type { Metadata } from 'next';
import { Header } from '@/components/sections/header';
import { SiteFooter } from '@/components/sections/site-footer';
import { DemoNotice } from '@/components/ui/demo-notice';
import { PropertyCatalog } from '@/features/properties/components/property-catalog';
import { getProperties } from '@/features/properties/data/repository';
import { InternalTheme } from '@/components/theme/internal-theme';

export const metadata: Metadata = { title: 'Seleção de imóveis | Horizonte Global', description: 'Explore o catálogo demonstrativo da Horizonte Global. Imóveis e valores fictícios.', alternates: { canonical: '/imoveis' }, openGraph: { title: 'Seleção demonstrativa de imóveis', url: '/imoveis' } };

export default async function PropertiesPage({ searchParams }: { searchParams: Promise<{ finalidade?: string }> }) {
  const properties = await getProperties();
  const { finalidade } = await searchParams;
  const initialPurpose = finalidade === 'venda' || finalidade === 'aluguel' ? finalidade : 'todos';
  return <InternalTheme variant="dark"><Header solid /><main id="conteudo" className="inner-page catalog-page">
    <header className="service-page__heading container internal-search-heading">
      <h1>Encontre seu próximo horizonte.</h1><p>Explore a seleção por finalidade, região e características. Um primeiro olhar para o lugar que você procura.</p>
    </header>
    <div className="container catalog-page__body"><DemoNotice /><PropertyCatalog key={initialPurpose} properties={properties} initialPurpose={initialPurpose} /></div>
  </main><SiteFooter /></InternalTheme>;
}
