export const interests = ['Comprar um imóvel', 'Vender um imóvel', 'Alugar um imóvel', 'Conhecer a Horizonte Global', 'Parcerias', 'Outros assuntos'] as const;
export type Contact = { name: string; email: string; phone: string; interest: string; message: string };
export type ContactErrors = Partial<Record<keyof Contact | 'contact' | 'form', string>>;
export type Validation = { ok: true; data: Contact; spam: boolean } | { ok: false; errors: ContactErrors };

export function validateContact(input: unknown): Validation {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { ok: false, errors: { form: 'Confira os dados do formulário.' } };
  const values = input as Record<string, unknown>;
  const limits = { name: 120, email: 200, phone: 30, interest: 80, message: 2000, website: 200 };
  const errors: ContactErrors = {};
  const normalized: Record<string, string> = {};
  for (const [key, limit] of Object.entries(limits)) {
    const value = values[key] ?? '';
    if (typeof value !== 'string' || value.length > limit || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value) || (key !== 'message' && /[\r\n]/.test(value))) {
      errors[key === 'website' ? 'form' : key as keyof Contact] = 'Confira o campo e respeite o limite de caracteres.';
    } else normalized[key] = value.trim();
  }
  const data: Contact = { name: normalized.name ?? '', email: normalized.email ?? '', phone: normalized.phone ?? '', interest: normalized.interest ?? '', message: normalized.message ?? '' };
  if (!data.name) errors.name = 'Informe seu nome.';
  if (!(interests as readonly string[]).includes(data.interest)) errors.interest = 'Selecione um interesse válido.';
  if (!data.email) errors.email = 'Informe seu email.';
  else if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(data.email)) errors.email = 'Informe um email válido.';
  const digits = data.phone.replace(/\D/g, '');
  if (!data.phone) errors.phone = 'Informe seu telefone.';
  else if (!/^\+?[\d\s().-]+$/.test(data.phone) || digits.length < 10 || digits.length > 15) errors.phone = 'Informe um telefone com DDD (10 a 15 dígitos).';
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data, spam: Boolean(normalized.website) };
}
