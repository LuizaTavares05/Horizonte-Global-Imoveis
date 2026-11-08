const ATTRIBUTION_KEY = 'horizonte.leads.utm.v1';
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'] as const;
type Attribution = Record<(typeof UTM_KEYS)[number], string | null>;
export type LeadResponse = { ok: true; repetido?: boolean };

let memoryAttribution: Attribution | null = null;
const emptyAttribution = (): Attribution => ({ utm_source: null, utm_medium: null, utm_campaign: null });

export function captureLeadAttribution(search?: string): Attribution {
  if (typeof window === 'undefined') return emptyAttribution();
  const params = new URLSearchParams(search ?? window.location.search);
  if (UTM_KEYS.some(key => params.has(key))) {
    // A new campaign replaces the whole set; normal navigation preserves it.
    memoryAttribution = {
      utm_source: params.get('utm_source') || null,
      utm_medium: params.get('utm_medium') || null,
      utm_campaign: params.get('utm_campaign') || null,
    };
    try { window.sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(memoryAttribution)); } catch { /* Keep attribution in memory when storage is blocked. */ }
  }
  if (memoryAttribution) return { ...memoryAttribution };
  try {
    const stored: unknown = JSON.parse(window.sessionStorage.getItem(ATTRIBUTION_KEY) ?? 'null');
    if (stored && typeof stored === 'object' && !Array.isArray(stored) && UTM_KEYS.every(key => key in stored && (stored[key as keyof typeof stored] === null || typeof stored[key as keyof typeof stored] === 'string'))) {
      const values = stored as Attribution;
      memoryAttribution = { utm_source: values.utm_source, utm_medium: values.utm_medium, utm_campaign: values.utm_campaign };
      return { ...memoryAttribution };
    }
  } catch { /* Invalid or unavailable storage does not prevent subscription. */ }
  return emptyAttribution();
}

export async function enviarLead(email: string, origem: string, website = ''): Promise<LeadResponse> {
  const normalizedEmail = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || normalizedEmail.length > 254) {
    throw new Error('Confira o email informado e tente novamente.');
  }
  const endpoint = process.env.NEXT_PUBLIC_LEADS_URL?.trim();
  try {
    const url = new URL(endpoint ?? '');
    if (url.protocol !== 'https:' || !url.pathname.endsWith('/exec') || !origem.trim()) throw new Error();
  } catch {
    throw new Error('O cadastro está temporariamente indisponível. Tente novamente mais tarde.');
  }

  const payload = { email: normalizedEmail, website, origem: origem.trim(), ...captureLeadAttribution() };
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    // Do not add headers: a string body uses text/plain and stays CORS-simple.
    // Read the real JSON response; no no-cors mode or automatic retries.
    const response = await fetch(endpoint!, { method: 'POST', body: JSON.stringify(payload), signal: controller.signal });
    let result: unknown;
    try { result = await response.json(); } catch {
      throw new Error('Não foi possível confirmar seu cadastro. Tente novamente mais tarde.');
    }
    if (response.ok && result && typeof result === 'object' && 'ok' in result && result.ok === true) {
      return { ok: true, ...('repetido' in result && result.repetido === true ? { repetido: true } : {}) };
    }
    if (result && typeof result === 'object' && 'ok' in result && result.ok === false) {
      const invalidEmail = 'erro' in result && result.erro === 'E-mail inválido';
      throw new Error(invalidEmail ? 'Confira o email informado e tente novamente.' : 'Não foi possível salvar seu email. Tente novamente.');
    }
    throw new Error('Não foi possível confirmar seu cadastro. Tente novamente mais tarde.');
  } catch (error) {
    if (error instanceof Error && !(error instanceof TypeError) && error.name !== 'AbortError') throw error;
    throw new Error('Não foi possível confirmar o envio. Confira sua conexão e tente novamente.');
  } finally { clearTimeout(timeout); }
}
