'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { site } from '@/lib/site';

export function InquiryForm() {
  const [messageUrl, setMessageUrl] = useState('');
  const [interactive, setInteractive] = useState(false);
  useEffect(() => setInteractive(true), []);

  function prepareMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const value = (name: string) => String(fields.get(name) ?? '').trim();
    const lines = [
      'Olá! Gostaria de falar com a Horizonte Global.',
      `Nome: ${value('name')}`,
      `Interesse: ${value('interest')}`,
    ];
    if (value('email')) lines.push(`Email: ${value('email')}`);
    if (value('phone')) lines.push(`Telefone: ${value('phone')}`);
    if (value('message')) lines.push(`Mensagem: ${value('message')}`);
    setMessageUrl(`${site.contact}?text=${encodeURIComponent(lines.join('\n'))}`);
  }

  return <form className="inquiry-form" method="post" onSubmit={prepareMessage} onChange={() => setMessageUrl('')}>
    <div className="inquiry-form__heading"><p className="eyebrow">Contate-nos</p><h2>Vamos conversar.</h2></div>
    <p className="inquiry-form__hint">Campos com * são obrigatórios.</p>
    <div className="inquiry-form__grid">
      <label className="inquiry-form__wide" htmlFor="inquiry-name">Seu nome *<input id="inquiry-name" name="name" autoComplete="name" required maxLength={120} /></label>
      <label htmlFor="inquiry-email">Email (opcional)<input id="inquiry-email" name="email" type="email" autoComplete="email" maxLength={200} /></label>
      <label htmlFor="inquiry-phone">Telefone (opcional)<input id="inquiry-phone" name="phone" type="tel" autoComplete="tel" maxLength={30} /></label>
      <label className="inquiry-form__wide" htmlFor="inquiry-interest">Interesse *<select id="inquiry-interest" name="interest" defaultValue="" required><option value="" disabled>Selecione uma opção</option>{['Comprar um imóvel', 'Vender um imóvel', 'Alugar um imóvel', 'Conhecer a Horizonte Global', 'Parcerias', 'Outros assuntos'].map(option => <option key={option}>{option}</option>)}</select></label>
      <label className="inquiry-form__wide" htmlFor="inquiry-message">Sua mensagem<textarea id="inquiry-message" name="message" rows={5} maxLength={2000} placeholder="Como podemos ajudar?" /></label>
    </div>
    <p id="inquiry-handoff" className="inquiry-form__hint">Prepare a mensagem e revise antes de abrir o WhatsApp. Os dados preenchidos serão incluídos nela; o envio é feito por você no aplicativo.</p>
    <button type="submit" className="button button--primary" disabled={!interactive} aria-describedby="inquiry-handoff">Preparar mensagem</button>
    <div className="inquiry-form__handoff" role="status">{messageUrl && <><p>Mensagem preparada. Abra o WhatsApp para revisar e enviar à equipe.</p><a className="button button--secondary" href={messageUrl} target="_blank" rel="noopener noreferrer">Continuar no WhatsApp ↗</a></>}</div>
    <noscript><p>O preparo da mensagem exige JavaScript. Para conversar diretamente com a equipe, <a className="text-link" href={site.contact}>acesse o WhatsApp</a>.</p></noscript>
  </form>;
}
