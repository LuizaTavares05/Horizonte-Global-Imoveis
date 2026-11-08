'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { site } from '@/lib/site';
import { interests, validateContact, type ContactErrors } from '@/lib/contact/validation';

export function InquiryForm() {
  const [status, setStatus] = useState<'initial' | 'validating' | 'sending' | 'success' | 'error'>('initial');
  const [feedback, setFeedback] = useState('');
  const [errors, setErrors] = useState<ContactErrors>({});
  const submitting = useRef(false);
  const attempt = useRef<{ payload: string; key: string } | null>(null);
  const [interactive, setInteractive] = useState(false);
  useEffect(() => setInteractive(true), []);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form).entries());
    setStatus('validating'); setErrors({}); setFeedback('Validando os dados…');
    const validation = validateContact(fields);
    if (!validation.ok) {
      setStatus('error'); setErrors(validation.errors);
      setFeedback(Object.values(validation.errors).join(' '));
      const first = Object.keys(validation.errors)[0];
      const name = first === 'contact' ? 'email' : first;
      const element = form.elements.namedItem(name);
      if (element instanceof HTMLElement) element.focus();
      return;
    }
    submitting.current = true;
    setStatus('sending'); setFeedback('Enviando sua mensagem…');
    const payload = JSON.stringify({ ...validation.data, website: fields.contact_check ?? '' });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);
    try {
      if (!attempt.current || attempt.current.payload !== payload) attempt.current = { payload, key: crypto.randomUUID() };
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': attempt.current.key }, body: payload, signal: controller.signal });
      const result = await response.json();
      if (!response.ok || result?.ok !== true) {
        if (response.status === 400 && result.errors) setErrors(result.errors);
        if (response.status === 400 && result.code === 'FORM_CHECK_FAILED') throw new Error('A verificação do formulário falhou. Atualize a página e tente novamente. Seus dados não foram enviados.');
        throw new Error(response.status === 429 ? 'Muitas tentativas. Aguarde alguns minutos e tente novamente.' : 'Não foi possível confirmar o envio. Seus dados foram preservados. Aguarde e tente novamente ou fale pelo WhatsApp.');
      }
      form.reset(); attempt.current = null;
      setStatus('success'); setFeedback('Sua mensagem foi aceita pelo serviço de email. Obrigado pelo contato.');
    } catch (error) {
      setStatus('error');
      setFeedback(error instanceof Error && error.name !== 'AbortError' && !(error instanceof TypeError) ? error.message : 'Não foi possível confirmar o envio. Seus dados foram preservados. Aguarde antes de tentar novamente.');
    } finally { clearTimeout(timeout); submitting.current = false; }
  }

  const busy = status === 'validating' || status === 'sending';
  const fieldState = (name: keyof ContactErrors) => ({ 'aria-invalid': Boolean(errors[name] || ((name === 'email' || name === 'phone') && errors.contact)), 'aria-describedby': 'inquiry-contact-rule inquiry-feedback', disabled: busy });
  return <form className="inquiry-form" method="post" noValidate aria-busy={busy} onSubmit={sendMessage} onChange={() => { if (!submitting.current) { setStatus('initial'); setErrors({}); setFeedback(''); } }}>
    <div className="inquiry-form__heading"><p className="eyebrow">Contate-nos</p><h2>Vamos conversar.</h2></div>
    <p className="inquiry-form__hint" id="inquiry-contact-rule">Campos com * são obrigatórios. Informe seu email e telefone para contato.</p>
    {/* Disabled keeps browser autofill out of the submitted form data. */}
    <div className="inquiry-form__honeypot" aria-hidden="true"><label htmlFor="inquiry-contact-check">Deixe este campo vazio<input id="inquiry-contact-check" name="contact_check" type="text" tabIndex={-1} autoComplete="off" disabled data-lpignore="true" data-1p-ignore="true" maxLength={200} /></label></div>
    <div className="inquiry-form__grid">
      <label className="inquiry-form__wide" htmlFor="inquiry-name">Seu nome *<input id="inquiry-name" name="name" autoComplete="name" required maxLength={120} {...fieldState('name')} /></label>
      <label htmlFor="inquiry-email">Email *<input id="inquiry-email" name="email" type="email" autoComplete="email" required maxLength={200} {...fieldState('email')} /></label>
      <label htmlFor="inquiry-phone">Telefone *<input id="inquiry-phone" name="phone" type="tel" autoComplete="tel" required maxLength={30} {...fieldState('phone')} /></label>
      <label className="inquiry-form__wide" htmlFor="inquiry-interest">Interesse *<select id="inquiry-interest" name="interest" defaultValue="" required {...fieldState('interest')}><option value="" disabled>Selecione uma opção</option>{interests.map(option => <option key={option}>{option}</option>)}</select></label>
      <label className="inquiry-form__wide" htmlFor="inquiry-message">Sua mensagem<textarea id="inquiry-message" name="message" rows={5} maxLength={2000} placeholder="Como podemos ajudar?" {...fieldState('message')} /></label>
    </div>
    <p id="inquiry-handoff" className="inquiry-form__hint">Sua mensagem será encaminhada por email para atendimento desta solicitação, sem inscrição automática em marketing. Consulte a <a href={`${site.originalUrl}/politica-privacidade`} target="_blank" rel="noopener noreferrer">Política de Privacidade</a>.</p>
    <button type="submit" className="button button--primary" disabled={!interactive || busy} aria-describedby="inquiry-handoff">{status === 'validating' ? 'Validando…' : status === 'sending' ? 'Enviando…' : status === 'error' ? 'Tentar novamente' : 'Enviar mensagem'}</button>
    <div id="inquiry-feedback" className="inquiry-form__handoff" role={status === 'error' ? 'alert' : 'status'} aria-live={status === 'error' ? 'assertive' : 'polite'}>{feedback}</div>
    <noscript><p>O formulário exige JavaScript. Para conversar com a equipe, <a className="text-link" href={site.contact}>acesse o WhatsApp</a>.</p></noscript>
  </form>;
}
