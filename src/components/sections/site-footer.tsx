import Link from 'next/link';
import { brandLogos, resolveNavigationHref, site } from '@/lib/site';
import { company } from '@/lib/company';

const supportLinks = [
  { label: 'Portal Horizonte Global ↗', href: site.originalUrl },
  { label: 'WhatsApp ↗', href: site.contact },
  { label: 'Contato', href: '/contato' },
] as const;

export function SiteFooter() {
  return <footer data-theme-trigger="dark" className="site-footer site-footer--divided">
    <div className="site-footer__main"><div className="container">
    <div className="site-footer__columns">
      <div className="site-footer__brand"><Link href="/" aria-label="Horizonte Global — início"><span className="footer-brand" aria-hidden="true">{/* eslint-disable-next-line @next/next/no-img-element */}<img className="footer-brand__dark" src={brandLogos.dark} width="320" height="214" alt="" />{/* eslint-disable-next-line @next/next/no-img-element */}<img className="footer-brand__light" src={brandLogos.light} width="320" height="214" alt="" /></span></Link></div>
      <div><h2>Nossos canais</h2><nav aria-label="Nossos canais">{supportLinks.map(item => item.href.startsWith('https://') ? <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer">{item.label}</a> : <Link key={item.label} href={resolveNavigationHref(item.href)} scroll>{item.label}</Link>)}</nav></div>
      <div className="site-footer__contact"><h2>{company.legalDisplayName}</h2><p>CRECI: {company.creci}</p><a href={`tel:${company.phone}`}>{company.phoneLabel}</a><a href={site.contact}>Fale pelo WhatsApp ↗</a><a href={`mailto:${company.email}`}>{company.email}</a><address>{company.address}<br />CEP {company.postalCode}</address></div>
    </div>
    </div></div>
    <div className="site-footer__bottom-band"><div className="site-footer__bottom container"><span>© {new Date().getFullYear()} Horizonte Global. Todos os direitos reservados.</span><span>Pessoas. Confiança. Novos horizontes.</span></div></div>
  </footer>;
}
