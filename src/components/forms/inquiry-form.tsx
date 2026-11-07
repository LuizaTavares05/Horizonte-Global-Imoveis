'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { site } from '@/lib/site';

export function InquiryForm({ variant = 'contact' }: { variant?: 'contact' | 'property' }) {
  const owner = variant === 'property';
  const [messageUrl, setMessageUrl] = useState('');
  const [interactive, setInteractive] = useState(false);
  useEffect(() => setInteractive(true), []);

  function prepareMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const value = (name: string) => String(fields.get(name) ?? '').trim();
    const lines = [
      owner ? 'Olá! Gostaria de anunciar meu imóvel com a Horizonte Global.' : 'Olá! Gostaria de falar com a Horizonte Global.',
      `Nome: ${value('name')}`, `Email: ${value('email')}`, `Telefone: ${value('phone')}`,
      `Interesse: ${value('interest')}`,
    ];
    if (owner) lines.push(`Tipo de imóvel: ${value('propertyType')}`, `Localização: ${value('location')}`);
    if (value('message')) lines.push(`Mensagem: ${value('message')}`);
    setMessageUrl(`${site.contact}?text=${encodeURIComponent(lines.join('\n'))}`);
  }

  return <form className="inquiry-form" method="post" onSubmit={prepareMessage} onChange={() => setMessageUrl('')}>
    <div className="inquiry-form__heading"><p className="eyebrow">{owner ? 'Seu imóvel, um novo horizonte' : 'Contate-nos'}</p><h2>{owner ? 'Conte sobre seu imóvel.' : 'Planeje sua próxima transação.'}</h2></div>
    <p className="inquiry-form__hint">Campos com * são obrigatórios.</p>
    <div className="inquiry-form__grid">
      <label className="inquiry-form__wide" htmlFor="inquiry-name">Seu nome *<input id="inquiry-name" name="name" autoComplete="name" required maxLength={120} /></label>
      <label htmlFor="inquiry-email">Email *<input id="inquiry-email" name="email" type="email" autoComplete="email" required maxLength={200} /></label>
      <label htmlFor="inquiry-phone">Seu telefone *<input id="inquiry-phone" name="phone" type="tel" autoComplete="tel" required maxLength={30} /></label>
      <label className="inquiry-form__wide" htmlFor="inquiry-interest">Interesse *<select id="inquiry-interest" name="interest" defaultValue="" required><option value="" disabled>Selecione uma opção</option>{(owner ? ['Vender meu imóvel', 'Alugar meu imóvel', 'Vender ou alugar meu imóvel'] : ['Comprar um imóvel', 'Alugar um imóvel', 'Anunciar meu imóvel', 'Investimentos', 'Outros assuntos']).map(option => <option key={option}>{option}</option>)}</select></label>
      {owner && <>
        <label htmlFor="inquiry-type">Tipo de imóvel *<select id="inquiry-type" name="propertyType" defaultValue="" required><option value="" disabled>Selecione</option>{['Casa', 'Casa em condomínio', 'Apartamento', 'Cobertura', 'Studio', 'Terreno', 'Comercial', 'Outro'].map(option => <option key={option}>{option}</option>)}</select></label>
        <label htmlFor="inquiry-location">Bairro e cidade *<input id="inquiry-location" name="location" placeholder="Ex.: Itaipava, Petrópolis" required maxLength={180} /></label>
      </>}
      <label className="inquiry-form__wide" htmlFor="inquiry-message">{owner ? 'Conte um pouco mais sobre o imóvel' : 'Sua mensagem'}<textarea id="inquiry-message" name="message" rows={5} maxLength={2000} placeholder={owner ? 'Área aproximada, quartos e outras características.' : 'Como podemos ajudar?'} /></label>
    </div>
    <p id="inquiry-handoff" className="inquiry-form__hint">Prepare a mensagem e revise antes de abrir o WhatsApp. Os dados preenchidos serão incluídos nela; o envio é feito por você no aplicativo.</p>
    <button type="submit" className="button button--primary" disabled={!interactive} aria-describedby="inquiry-handoff">Preparar mensagem</button>
    <div className="inquiry-form__handoff" role="status">{messageUrl && <><p>Mensagem preparada. Abra o WhatsApp para revisar e enviar à equipe.</p><a className="button button--secondary" href={messageUrl} target="_blank" rel="noopener noreferrer">Continuar no WhatsApp ↗</a></>}</div>
    <noscript><p>O preparo da mensagem exige JavaScript. Para conversar diretamente com a equipe, <a className="text-link" href={site.contact}>acesse o WhatsApp</a>.</p></noscript>
  </form>;
}
