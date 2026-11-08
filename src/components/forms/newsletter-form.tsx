'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Arrow } from '@/components/ui/arrow';
import { enviarLead } from '@/lib/leads';
import { useCopy } from '@/i18n/copy';
import '@/styles/leads.css';

// Temporary destination: privacy policy linked by the original company portal.
const privacyPolicyUrl = 'https://horizonteglobalnegocios.com.br/politica-privacidade';

export function NewsletterForm({ origem = 'novidades' }: { origem?: string }) {
  const { news: copy, common } = useCopy();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [interactive, setInteractive] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const submitting = useRef(false);
  useEffect(() => setInteractive(true), []);

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const website = String(new FormData(event.currentTarget).get('newsletter_check') ?? '');
    submitting.current = true;
    setStatus('sending'); setMessage('');
    try {
      await enviarLead(email, origem, website);
      setStatus('success'); setMessage(copy.success); setEmail('');
    } catch (error) {
      setStatus('error'); setMessage(error instanceof Error ? ({
        'Confira o email informado e tente novamente.': copy.invalidEmail,
        'O cadastro está temporariamente indisponível. Tente novamente mais tarde.': copy.unavailable,
        'Não foi possível confirmar seu cadastro. Tente novamente mais tarde.': copy.unconfirmed,
        'Não foi possível salvar seu email. Tente novamente.': copy.saveError,
        'Não foi possível confirmar o envio. Confira sua conexão e tente novamente.': copy.connectionError,
      }[error.message] ?? copy.error) : copy.error);
    } finally { submitting.current = false; }
  }

  return <form className="newsletter-form" onSubmit={subscribe} aria-busy={status === 'sending'}>
    {/* Disabled excludes browser/password-manager autofill from the lead payload. */}
    <div className="newsletter-form__honeypot" aria-hidden="true"><label htmlFor="newsletter-check">{common.emptyTrap}</label><input id="newsletter-check" name="newsletter_check" type="text" tabIndex={-1} autoComplete="off" disabled data-lpignore="true" data-1p-ignore="true" aria-hidden="true" /></div>
    <label htmlFor="newsletter-email">{copy.email}</label>
    <input id="newsletter-email" name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254} placeholder={copy.placeholder} value={email} disabled={status === 'sending'} onChange={event => { setEmail(event.target.value); setStatus('idle'); setMessage(''); }} aria-describedby={message ? 'newsletter-feedback' : undefined} />
    <button type="submit" className="button button--primary" disabled={!interactive || status === 'sending'}>{status === 'sending' ? copy.sending : status === 'error' ? common.retry : copy.submit}<Arrow /></button>
    <p className="newsletter-form__privacy">{copy.privacy} <a href={privacyPolicyUrl} target="_blank" rel="noopener noreferrer">{common.privacy}</a>.</p>
    <p id="newsletter-feedback" className="newsletter-form__feedback" role={status === 'error' ? 'alert' : 'status'}>{message}</p>
    <noscript><p>{copy.noScript}</p></noscript>
  </form>;
}
