import Link from 'next/link';
import { brandLogos, resolveNavigationHref, site } from '@/lib/site';
import { company } from '@/lib/company';
import { useCopy, useLocaleHref } from '@/i18n/copy';
import { Arrow } from '@/components/ui/arrow';
import { SocialIcon } from '@/components/ui/social-icon';

const supportLinks = [
  { label: 'Portal Horizonte Global', href: site.originalUrl },
  { label: 'WhatsApp', href: site.contact },
  { label: 'Contato', href: '/contato' },
] as const;

const socialLinks = [
  { network: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/horizonteglobalimoveis/' },
  { network: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@HorizonteGlobalIm%C3%B3veis' },
  { network: 'tiktok', label: 'TikTok', href: 'https://www.tiktok.com/@horizonteglobalimoveis' },
] as const;

export function SiteFooter() {
  const copy = useCopy();
  const href = useLocaleHref();
  const labels = [copy.footer.portal, 'WhatsApp', copy.header.contact];
  return <footer data-theme-trigger="dark" className="site-footer site-footer--divided">
    <div className="site-footer__main"><div className="container">
    <div className="site-footer__columns">
      <div className="site-footer__brand"><Link href={href('/')} aria-label={copy.common.homeLabel}><span className="footer-brand" aria-hidden="true">{/* eslint-disable-next-line @next/next/no-img-element */}<img className="footer-brand__dark" src={brandLogos.dark} width="320" height="214" alt="" />{/* eslint-disable-next-line @next/next/no-img-element */}<img className="footer-brand__light" src={brandLogos.light} width="320" height="214" alt="" /></span></Link></div>
      <div><h2>{copy.footer.channels}</h2><nav aria-label={copy.footer.channels}>{supportLinks.map((item, index) => item.href.startsWith('https://') ? <a key={item.href} href={item.href} target="_blank" rel="noopener noreferrer">{labels[index]} <Arrow diagonal /></a> : <Link key={item.href} href={href(resolveNavigationHref(item.href))} scroll>{labels[index]}</Link>)}</nav>
        <nav className="site-footer__social" aria-label="Instagram / YouTube / TikTok">
          {socialLinks.map(link => <a key={link.network} href={link.href} aria-label={link.label} title={link.label} target="_blank" rel="noopener noreferrer"><SocialIcon network={link.network} /></a>)}
        </nav>
      </div>
      <div className="site-footer__contact"><h2>{company.legalDisplayName}</h2><p>CRECI: {company.creci}</p><a href={`tel:${company.phone}`}>{company.phoneLabel}</a><a href={site.contact}>{copy.common.whatsapp} <Arrow diagonal /></a><a href={`mailto:${company.email}`}>{company.email}</a><address>{company.address}<br />{copy.footer.postal} {company.postalCode}</address></div>
    </div>
    </div></div>
    <div className="site-footer__bottom-band"><div className="site-footer__bottom container"><span>© {new Date().getFullYear()} Horizonte Global. {copy.footer.rights}</span><span>{copy.footer.motto}</span></div></div>
  </footer>;
}
