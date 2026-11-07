import Link from 'next/link';
import { brandLogos, navigation, resolveNavigationHref, site } from '@/lib/site';
import { company } from '@/lib/company';

const supportLinks = [
  { label: 'Buscar imóveis', href: '/imoveis' },
  { label: 'Anunciar imóvel', href: '/anuncie' },
  { label: 'Contato', href: '/contato' },
] as const;

export function SiteFooter() {
  return <footer data-theme-trigger="dark" className="site-footer site-footer--divided container">
    <div className="site-footer__top"><Link href="/" aria-label="Horizonte Global — início"><span className="footer-brand" aria-hidden="true">{/* eslint-disable-next-line @next/next/no-img-element */}<img className="footer-brand__dark" src={brandLogos.dark} width="180" height="120" alt="" />{/* eslint-disable-next-line @next/next/no-img-element */}<img className="footer-brand__light" src={brandLogos.light} width="180" height="120" alt="" /></span></Link></div>
    <div className="site-footer__columns">
      <div className="site-footer__institution"><p>{company.description}</p><p>{company.regions}</p></div>
      <div><h2>Navegação rápida</h2><nav aria-label="Navegação do rodapé">{navigation.map(item => <Link key={item.label} href={resolveNavigationHref(item.href)} scroll>{item.label}</Link>)}</nav></div>
      <div><h2>Suporte ao cliente</h2><nav aria-label="Suporte ao cliente">{supportLinks.map(item => <Link key={item.label} href={resolveNavigationHref(item.href)} scroll>{item.label}</Link>)}</nav></div>
      <div className="site-footer__contact"><h2>{company.legalDisplayName}</h2><p>CRECI: {company.creci}</p><a href={`tel:${company.phone}`}>{company.phoneLabel}</a><a href={site.contact}>Fale pelo WhatsApp ↗</a><a href={`mailto:${company.email}`}>{company.email}</a><address>{company.address}<br />CEP {company.postalCode}</address></div>
    </div>
    <div className="site-footer__bottom"><span>© {new Date().getFullYear()} Horizonte Global Imóveis. Todos os direitos reservados.</span><span>Catálogo demonstrativo · Imóveis e valores ilustrativos</span></div>
  </footer>;
}
