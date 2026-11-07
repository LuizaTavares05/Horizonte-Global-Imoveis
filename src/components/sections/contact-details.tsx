import { company } from '@/lib/company';
import { site } from '@/lib/site';

export function ContactDetails() {
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${company.address}, ${company.postalCode}`)}`;
  return <div className="contact-details">
    <p className="eyebrow">{company.legalDisplayName}</p>
    <dl>
      <div><dt>Telefone</dt><dd><a href={`tel:${company.phone}`}>{company.phoneLabel}</a></dd></div>
      <div><dt>WhatsApp</dt><dd><a href={site.contact} target="_blank" rel="noopener noreferrer">Converse com a equipe ↗</a></dd></div>
      <div><dt>Email</dt><dd><a href={`mailto:${company.email}`}>{company.email}</a></dd></div>
      <div><dt>Endereço</dt><dd><address>{company.address}<br />CEP {company.postalCode}</address><a className="text-link" href={maps} target="_blank" rel="noopener noreferrer">Ver no mapa ↗</a></dd></div>
    </dl>
    <p className="contact-details__registration">CRECI: {company.creci}</p>
  </div>;
}
