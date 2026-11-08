import type { Contact } from './validation';
import messages from '../../../messages/pt-BR.json' with { type: 'json' };

const colors = {
  wine: '#3C0009',
  ivory: '#F9EBDA',
  surface: '#FFF9F1',
  gold: '#DEB67A',
  bronze: '#8A6338',
  divider: '#E8D8C4',
  body: '#392B24',
} as const;

const business = {
  name: 'Horizonte Global Imóveis',
  creci: '12615',
  phone: '(24) 99329-2162',
  phoneLink: 'tel:+5524993292162',
  whatsappLink: 'https://wa.me/5524993292162',
  email: 'imoveis@horizonteglobalnegocios.com.br',
  address: ['Estrada do Contorno, Km 63, Loja 26', 'Bonsucesso, Itaipava, Petrópolis - RJ', 'CEP: 25730-760'],
} as const;

export function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]!));
}

function replyLink(contact: Contact) {
  if (contact.email) {
    const subject = encodeURIComponent(`Re: Novo contato — ${messages.contact.options[contact.interest as keyof typeof messages.contact.options]}`);
    const [local, domain] = contact.email.split('@');
    return { label: 'Responder ao interessado', href: `mailto:${encodeURIComponent(local)}@${encodeURIComponent(domain)}?subject=${subject}` };
  }
  const digits = contact.phone.replace(/\D/g, '');
  if (!digits) return null;
  const number = contact.phone.trim().startsWith('+') || digits.length > 11 ? `+${digits}` : `+55${digits}`;
  return { label: 'Ligar para o interessado', href: `tel:${number}` };
}

function valueCell(label: string, value: string, options: { href?: string; width?: string } = {}) {
  const content = options.href
    ? `<a href="${escapeHtml(options.href)}" style="color:${colors.wine};text-decoration:underline;overflow-wrap:anywhere">${escapeHtml(value)}</a>`
    : escapeHtml(value).replace(/\r\n?|\n/g, '<br>');
  return `<td class="contact-column" width="${options.width ?? '50%'}" valign="top" style="width:${options.width ?? '50%'};padding:0 10px 14px 0"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse"><tr><td style="padding:0 0 5px;color:${colors.bronze};font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;letter-spacing:1px;text-transform:uppercase">${escapeHtml(label)}</td></tr><tr><td style="padding:0;color:${colors.body};font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:23px;overflow-wrap:anywhere">${content}</td></tr></table></td>`;
}

export function contactEmail(contact: Contact, receivedAt: Date) {
  const date = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'medium' }).format(receivedAt);
  const received = `${date} (São Paulo)`;
  const origin = 'Formulário da landing page';
  const emailValue = contact.email || 'Não informado';
  const phoneValue = contact.phone || 'Não informado';
  const messageValue = contact.message || 'Não informada';
  const reply = replyLink(contact);
  const subject = `[Horizonte Global] Novo contato — ${messages.contact.options[contact.interest as keyof typeof messages.contact.options]}`;
  const text = [
    'NOVO CONTATO RECEBIDO',
    'Uma nova oportunidade chegou pelo landing page.',
    '',
    'DADOS DO INTERESSADO',
    `Nome: ${contact.name}`,
    `E-mail: ${emailValue}`,
    `Telefone: ${phoneValue}`,
    `Interesse: ${messages.contact.options[contact.interest as keyof typeof messages.contact.options]}`,
    '',
    'MENSAGEM',
    messageValue,
    '',
    'INFORMAÇÕES DO RECEBIMENTO',
    `Data e horário: ${received}`,
    `Origem: ${origin}`,
    ...(reply ? ['', `${reply.label}: ${reply.href}`] : []),
    '',
    business.name,
    `CRECI: ${business.creci}`,
    `Telefone: ${business.phone}`,
    `WhatsApp: ${business.whatsappLink}`,
    `E-mail: ${business.email}`,
    `Endereço: ${business.address.join(', ')}`,
    '',
    'Esta é uma notificação automática gerada pelo formulário de contato da Horizonte Global Imóveis.',
    'Os dados apresentados destinam-se exclusivamente ao atendimento desta solicitação e não devem ser utilizados automaticamente para campanhas de marketing.',
  ].join('\n');

  const replyButton = reply
    ? `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:24px auto 0;border-collapse:separate"><tr><td align="center" bgcolor="${colors.wine}" style="border-radius:4px"><a href="${escapeHtml(reply.href)}" style="display:inline-block;padding:14px 24px;color:${colors.surface};font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:bold;line-height:20px;text-decoration:none">${escapeHtml(reply.label)}</a></td></tr></table>`
    : '';

  const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<title>Novo contato recebido — Horizonte Global Imóveis</title>
<style>
@media only screen and (max-width:620px) {
  .email-shell { padding:12px 8px !important; }
  .email-content { padding:24px 18px !important; }
  .contact-column { display:block !important; width:100% !important; padding-right:0 !important; }
}
</style>
</head>
<body style="margin:0;padding:0;background-color:${colors.ivory};color:${colors.body};font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%">
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden">Uma nova oportunidade chegou pelo landing page.</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="${colors.ivory}" style="width:100%;border-collapse:collapse;background-color:${colors.ivory}">
  <tr><td class="email-shell" align="center" style="padding:30px 12px">
    <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;border-collapse:collapse">
      <tr><td align="center" bgcolor="${colors.wine}" style="padding:30px 24px 26px;background-color:${colors.wine}">
        <p style="margin:0;color:${colors.gold};font-family:Georgia,'Times New Roman',serif;font-size:20px;letter-spacing:1px;line-height:28px">Horizonte Global Imóveis</p>
        <table role="presentation" width="72" cellspacing="0" cellpadding="0" border="0" style="width:72px;margin:22px auto 18px;border-collapse:collapse"><tr><td height="1" bgcolor="${colors.gold}" style="height:1px;background-color:${colors.gold};font-size:0;line-height:0">&nbsp;</td></tr></table>
        <h1 style="margin:0;color:${colors.surface};font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:normal;line-height:34px">Novo contato recebido</h1>
        <p style="margin:8px 0 0;color:${colors.gold};font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:21px">Uma nova oportunidade chegou pela landing page.</p>
      </td></tr>
      <tr><td class="email-content" bgcolor="${colors.surface}" style="padding:30px 32px;background-color:${colors.surface}">
        <h2 style="margin:0 0 18px;color:${colors.wine};font-family:Georgia,'Times New Roman',serif;font-size:20px;font-weight:normal;line-height:27px">Dados do interessado</h2>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;border-collapse:collapse">
          <tr>${valueCell('Nome', contact.name)}${valueCell('E-mail', emailValue, contact.email ? { href: `mailto:${encodeURIComponent(contact.email.split('@')[0])}@${encodeURIComponent(contact.email.split('@')[1])}` } : {})}</tr>
          <tr>${valueCell('Telefone', phoneValue, contact.phone ? { href: `tel:${contact.phone.trim().startsWith('+') || contact.phone.replace(/\D/g, '').length > 11 ? '+' : '+55'}${contact.phone.replace(/\D/g, '')}` } : {})}${valueCell('Interesse', messages.contact.options[contact.interest as keyof typeof messages.contact.options])}</tr>
        </table>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;border-collapse:collapse"><tr><td style="padding:6px 0 20px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td height="1" bgcolor="${colors.divider}" style="height:1px;background-color:${colors.divider};font-size:0;line-height:0">&nbsp;</td></tr></table></td></tr></table>
        <h2 style="margin:0 0 10px;color:${colors.wine};font-family:Georgia,'Times New Roman',serif;font-size:20px;font-weight:normal;line-height:27px">Mensagem</h2>
        <div style="padding:16px;background-color:#FFFFFF;border:1px solid ${colors.divider};color:${colors.body};font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:24px;overflow-wrap:anywhere">${escapeHtml(messageValue).replace(/\r\n?|\n/g, '<br>')}</div>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;border-collapse:collapse"><tr><td style="padding:24px 0 20px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td height="1" bgcolor="${colors.divider}" style="height:1px;background-color:${colors.divider};font-size:0;line-height:0">&nbsp;</td></tr></table></td></tr></table>
        <h2 style="margin:0 0 14px;color:${colors.wine};font-family:Georgia,'Times New Roman',serif;font-size:20px;font-weight:normal;line-height:27px">Informações do recebimento</h2>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;border-collapse:collapse"><tr>${valueCell('Data e horário', received)}${valueCell('Origem', origin)}</tr></table>
        ${replyButton}
      </td></tr>
      <tr><td bgcolor="${colors.wine}" style="padding:24px 28px;background-color:${colors.wine}">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;border-collapse:collapse"><tr>
          <td class="contact-column" valign="top" style="padding:0 0 8px;color:${colors.surface};font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:21px">
            <strong style="color:${colors.gold};font-family:Georgia,'Times New Roman',serif;font-size:16px;font-weight:normal">${business.name}</strong><br>
            CRECI: ${business.creci}<br>
            Telefone: <a href="${business.phoneLink}" style="color:${colors.surface};text-decoration:underline">${business.phone}</a><br>
            WhatsApp: <a href="${business.whatsappLink}" style="color:${colors.surface};text-decoration:underline">${business.phone}</a><br>
            E-mail: <a href="mailto:${business.email}" style="color:${colors.surface};text-decoration:underline">${business.email}</a><br>
            Endereço: ${business.address.map(escapeHtml).join('<br>')}
          </td>
        </tr></table>
      </td></tr>
      <tr><td align="center" style="padding:18px 24px 0;color:${colors.bronze};font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:17px">
        <p style="margin:0 0 7px">Esta é uma notificação automática gerada pelo formulário de contato da Horizonte Global Imóveis.</p>
        <p style="margin:0">Os dados apresentados destinam-se exclusivamente ao atendimento desta solicitação e não devem ser utilizados automaticamente para campanhas de marketing.</p>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
  return { subject, text, html };
}
