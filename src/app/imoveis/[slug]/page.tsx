import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '@/components/sections/header';
import { SiteFooter } from '@/components/sections/site-footer';
import { DemoNotice } from '@/components/ui/demo-notice';
import { getProperties, getProperty } from '@/features/properties/data/repository';
import { formatPrice, propertyImage } from '@/features/properties/format';

type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() { return (await getProperties()).map(property => ({ slug: property.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const property = await getProperty(slug);
  return { title: property ? `${property.title} — Demonstração | Horizonte Global` : 'Imóvel não encontrado', alternates: { canonical: `/imoveis/${slug}` }, openGraph: { title: property?.title, url: `/imoveis/${slug}` } };
}
export default async function PropertyPage({ params }: Props) {
  const { slug } = await params;
  const property = await getProperty(slug);
  if (!property) notFound();
  return <><Header solid /><main id="conteudo" className="inner-page property-detail container"><Link href="/imoveis" className="text-link">← Voltar à seleção</Link><p className="eyebrow">{property.location}</p><h1>{property.title}</h1><DemoNotice /><figure className="property-detail__image">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={propertyImage(property, 'large')} alt={property.imageAlt} width="1200" height="800" /><figcaption>Fotografia ilustrativa · Imóvel fictício</figcaption></figure><div className="property-detail__body"><div><p className="eyebrow">Uma possibilidade para imaginar</p><h2>Espaço para o seu<br />próximo capítulo.</h2><p className="editorial-copy">{property.description}</p><ul className="property-highlights">{property.highlights.map(highlight => <li key={highlight}>{highlight}</li>)}</ul></div><aside className="property-summary"><p className="eyebrow">{property.purpose === 'venda' ? 'Venda' : 'Aluguel'} · Demonstração</p><p className="property-summary__price">{formatPrice(property)}</p><small>Valor fictício para teste de interface</small><dl><div><dt>Área</dt><dd>{property.area} m²</dd></div><div><dt>Quartos</dt><dd>{property.bedrooms}</dd></div><div><dt>Banheiros</dt><dd>{property.bathrooms}</dd></div><div><dt>Vagas</dt><dd>{property.parking}</dd></div></dl><p>Este imóvel não está sendo ofertado. Os dados e a imagem são demonstrativos.</p><Link className="button button--secondary" href="/imoveis">Explorar outros exemplos</Link></aside></div></main><SiteFooter /></>;
}
