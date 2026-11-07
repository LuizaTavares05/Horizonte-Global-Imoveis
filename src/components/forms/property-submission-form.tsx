'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { site } from '@/lib/site';
import { cadastroFromForm, enviarCadastro } from '@/lib/enviar-cadastro';

const addressFields = [
  { name: 'cep', label: 'CEP', required: false, autoComplete: 'postal-code' },
  { name: 'bairro', label: 'Bairro', required: true },
  { name: 'cidade', label: 'Cidade', required: true, autoComplete: 'address-level2' },
  { name: 'uf', label: 'Estado', required: true, autoComplete: 'address-level1' },
  { name: 'endereco', label: 'Logradouro', required: true, autoComplete: 'address-line1' },
  { name: 'numero', label: 'Número', required: true },
  { name: 'complemento', label: 'Complemento', required: false, autoComplete: 'address-line2' },
] as const;

export function PropertySubmissionForm() {
  const [interactive, setInteractive] = useState(false);
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [registrationId, setRegistrationId] = useState('');
  const [error, setError] = useState('');
  const submissionLock = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [photos, setPhotos] = useState(0);
  const [attachments, setAttachments] = useState(0);
  useEffect(() => setInteractive(true), []);

  async function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionLock.current || success) return;
    const dados = cadastroFromForm(event.currentTarget);
    submissionLock.current = true;
    setSending(true);
    setError('');
    try {
      const result = await enviarCadastro(dados);
      if (!result.ok) {
        const fields = Array.isArray(result.campos) ? result.campos.filter((field): field is string => typeof field === 'string') : [];
        setError(`${result.erro || 'Confira os campos obrigatórios e tente novamente.'}${fields.length ? ` Campos: ${fields.join(', ')}.` : ''}${result.code ? ` Referência: ${result.code}.` : ''}`);
        return;
      }
      setRegistrationId(result.id ?? '');
      setSuccess(true);
    } catch {
      // A connection/CORS/timeout error does not prove that the server failed
      // to save the row. Never retry a potentially completed POST automatically.
      setError('Não foi possível confirmar o cadastro. Seus dados foram mantidos. Antes de reenviar, consulte a equipe para evitar um cadastro duplicado.');
    } finally {
      submissionLock.current = false;
      setSending(false);
    }
  }

  function newRegistration() {
    formRef.current?.reset();
    setPhotos(0);
    setAttachments(0);
    setSuccess(false);
    setRegistrationId('');
    setError('');
  }

  const whatsappUrl = registrationId
    ? `${site.contact}?text=${encodeURIComponent(`Olá! Gostaria de enviar fotos e anexos do cadastro ${registrationId}.`)}`
    : site.contact;

  return <form ref={formRef} id="form-cadastro" className="inquiry-form property-submission" method="post" onSubmit={submitRegistration} aria-busy={sending}>
    <div className="property-submission__honeypot" aria-hidden="true"><label htmlFor="property-website">Website<input id="property-website" name="website" type="text" tabIndex={-1} autoComplete="off" /></label></div>
    <fieldset className="property-submission__fields" disabled={sending || success}>
    <p className="inquiry-form__hint">Campos com * são obrigatórios.</p>
    <fieldset><legend>Qual tipo de imóvel?</legend><div className="inquiry-form__grid">
      <label htmlFor="property-purpose">Finalidade do imóvel*<select id="property-purpose" name="finalidade" defaultValue="" required><option value="" disabled>Selecione</option><option>Venda</option><option>Locação</option><option>Venda e locação</option></select></label>
      <label htmlFor="property-category">Categoria*<select id="property-category" name="categoria" defaultValue="" required><option value="" disabled>Selecione</option>{['Apartamento', 'Casa', 'Casa em Condomínio', 'Cobertura', 'Sala Comercial', 'Studio', 'Terreno'].map(category => <option key={category}>{category}</option>)}</select></label>
    </div></fieldset>
    <fieldset><legend>Onde ele está?</legend><div className="inquiry-form__grid">{addressFields.map(field => <label key={field.name} htmlFor={`property-${field.name}`}>{field.label}{field.required ? '*' : ''}<input id={`property-${field.name}`} name={field.name} required={field.required} autoComplete={'autoComplete' in field ? field.autoComplete : undefined} inputMode={field.name === 'cep' ? 'numeric' : undefined} /></label>)}</div></fieldset>
    <fieldset><legend>Precisamos de alguns dados básicos</legend><div className="inquiry-form__grid"><label htmlFor="property-block">Bloco*<input id="property-block" name="Bloco" required /></label></div></fieldset>
    <fieldset><legend>Valores do imóvel</legend><div className="inquiry-form__grid"><label htmlFor="property-sale">Valor para venda*<input id="property-sale" name="ValorVenda" inputMode="decimal" required /></label><label htmlFor="property-rent">Valor para locação*<input id="property-rent" name="ValorLocacao" inputMode="decimal" required /></label></div></fieldset>
    <fieldset><legend><label htmlFor="property-description">Descreva o imóvel*</label></legend><textarea id="property-description" name="descricao" rows={5} required /></fieldset>
    <fieldset><legend>Fotos (opcional)</legend><p>Se quiser, selecione algumas imagens para apresentar o imóvel. Depois, podemos planejar as fotografias do anúncio.</p><label className="property-submission__upload" htmlFor="property-files">Clique para upload<input id="property-files" type="file" name="files" accept="image/*" multiple onChange={event => setPhotos(event.target.files?.length ?? 0)} /></label><p role="status">{photos > 0 ? `${photos} arquivo(s) selecionado(s).` : 'Nenhuma foto selecionada.'}</p></fieldset>
    <fieldset><legend>Anexos</legend><p>Adicione alguns documentos.</p><label className="property-submission__upload" htmlFor="property-attachments">Clique para upload<input id="property-attachments" type="file" name="attachments" multiple onChange={event => setAttachments(event.target.files?.length ?? 0)} /></label><p role="status">{attachments > 0 ? `${attachments} arquivo(s) selecionado(s).` : 'Nenhum anexo selecionado.'}</p></fieldset>
    <fieldset><legend>Dados pessoais</legend><p>Precisamos de alguns dados pessoais para que a equipe possa entrar em contato com você</p><div className="inquiry-form__grid"><label className="inquiry-form__wide" htmlFor="property-name">Nome*<input id="property-name" name="nome" autoComplete="name" required /></label><label htmlFor="property-phone">Telefone*<input id="property-phone" name="fone" type="tel" autoComplete="tel" required /></label><label htmlFor="property-email">E-mail*<input id="property-email" name="email" type="email" autoComplete="email" required /></label></div></fieldset>
    </fieldset>
    <p id="property-handoff" className="inquiry-form__hint">Ao enviar, os dados preenchidos serão encaminhados à equipe. Fotos e anexos ficam somente selecionados neste dispositivo e não são enviados à planilha; envie esses arquivos diretamente pelo WhatsApp.</p>
    <button className="button button--primary" type="submit" disabled={!interactive || sending || success} aria-describedby="property-handoff">{sending ? 'Enviando dados…' : success ? 'Cadastro enviado' : 'Enviar dados'}</button>
    <div role="status" aria-live="polite">{sending && <p>Aguarde a confirmação do cadastro.</p>}</div>
    {error && <div className="inquiry-form__handoff" role="alert"><p>{error}</p><a className="text-link" href={site.contact} target="_blank" rel="noopener noreferrer">Consultar a equipe no WhatsApp ↗</a></div>}
    {success && <div className="inquiry-form__handoff" role="status"><p>Cadastro enviado! Nossa equipe vai entrar em contato.{registrationId && <> Protocolo: <strong>{registrationId}</strong>.</>}</p><p>Fotos e anexos ainda precisam ser enviados diretamente à equipe.</p><div className="property-submission__actions"><a className="button button--secondary" href={whatsappUrl} target="_blank" rel="noopener noreferrer">Enviar arquivos pelo WhatsApp ↗</a><button className="button button--secondary" type="button" onClick={newRegistration}>Novo cadastro</button></div></div>}
    <noscript><p>Para enviar os dados diretamente à equipe, <a className="text-link" href={site.contact}>acesse o WhatsApp</a>.</p></noscript>
  </form>;
}
