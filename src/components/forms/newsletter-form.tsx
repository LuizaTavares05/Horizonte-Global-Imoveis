'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Arrow } from '@/components/ui/arrow';
import { enviarLead } from '@/lib/leads';
import '@/styles/leads.css';

// Temporary destination: privacy policy linked by the original company portal.
const privacyPolicyUrl = 'https://horizonteglobalnegocios.com.br/politica-privacidade';

export function NewsletterForm({ origem = 'novidades' }: { origem?: string }) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [interactive, setInteractive] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const submitting = useRef(false);
  useEffect(() => setInteractive(true), []);

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const website = String(new FormData(event.currentTarget).get('website') ?? '');
    submitting.current = true;
    setStatus('sending'); setMessage('');
    try {
      await enviarLead(email, origem, website);
      setStatus('success'); setMessage('Pronto! Você está na nossa lista de novidades.'); setEmail('');
    } catch (error) {
      setStatus('error'); setMessage(error instanceof Error ? error.message : 'Não foi possível enviar. Tente novamente.');
    } finally { submitting.current = false; }
  }

  return <form className="newsletter-form" onSubmit={subscribe} aria-busy={status === 'sending'}>
    <div className="newsletter-form__honeypot" aria-hidden="true"><label htmlFor="newsletter-website">Website</label><input id="newsletter-website" name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" /></div>
    <label htmlFor="newsletter-email">Seu email</label>
    <input id="newsletter-email" name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254} placeholder="voce@exemplo.com" value={email} disabled={status === 'sending'} onChange={event => { setEmail(event.target.value); setStatus('idle'); setMessage(''); }} aria-describedby={message ? 'newsletter-feedback' : undefined} />
    <button type="submit" className="button button--primary" disabled={!interactive || status === 'sending'}>{status === 'sending' ? 'Enviando...' : status === 'error' ? 'Tentar novamente' : 'Quero receber novidades'}<Arrow /></button>
    <p className="newsletter-form__privacy">Ao enviar, você concorda com nossa <a href={privacyPolicyUrl} target="_blank" rel="noopener noreferrer">Política de Privacidade</a>.</p>
    <p id="newsletter-feedback" className="newsletter-form__feedback" role={status === 'error' ? 'alert' : 'status'}>{message}</p>
    <noscript><p>Ative o JavaScript para enviar seu email pelo formulário.</p></noscript>
  </form>;
}
