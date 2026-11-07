const fieldNames = {
  finalidade: 'finalidade', categoria: 'categoria', bloco: 'Bloco', cep: 'cep',
  logradouro: 'endereco', numero: 'numero', complemento: 'complemento', bairro: 'bairro',
  cidade: 'cidade', estado: 'uf', valorVenda: 'ValorVenda', valorLocacao: 'ValorLocacao',
  descricao: 'descricao', nome: 'nome', telefone: 'fone', email: 'email', website: 'website',
} as const;

export const cadastroFieldNames = Object.keys(fieldNames) as (keyof typeof fieldNames)[];

export function cadastroFromForm(form: HTMLFormElement): Record<keyof typeof fieldNames, string> {
  const data = new FormData(form);
  // Explicit mapping excludes File objects: the supplied endpoint contract only
  // describes text fields, not uploads or storage of photos/documents.
  return Object.fromEntries(Object.entries(fieldNames).map(([target, source]) => {
    const value = data.get(source);
    return [target, typeof value === 'string' ? value.trim() : ''];
  })) as Record<keyof typeof fieldNames, string>;
}

export type CadastroResult = { ok: boolean; id?: string; erro?: string; campos?: unknown; code?: string };

export async function enviarCadastro(dados: ReturnType<typeof cadastroFromForm>): Promise<CadastroResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);
  try {
    // Same-origin request: the server forwards once to Apps Script and checks
    // the Google response. No browser CORS dependency or opaque no-cors result.
    const response = await fetch('/api/cadastro', {
      method: 'POST', body: JSON.stringify(dados), signal: controller.signal,
      headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
    });
    const result: unknown = await response.json();
    if (!result || typeof result !== 'object' || !('ok' in result) || typeof result.ok !== 'boolean') {
      throw new Error('Resposta de cadastro inválida.');
    }
    if (!response.ok && result.ok) throw new Error('Resposta HTTP inesperada.');
    return {
      ok: result.ok,
      id: 'id' in result && typeof result.id === 'string' ? result.id : undefined,
      erro: 'erro' in result && typeof result.erro === 'string' ? result.erro : undefined,
      campos: 'campos' in result ? result.campos : undefined,
      code: 'code' in result && typeof result.code === 'string' ? result.code : undefined,
    };
  } finally {
    clearTimeout(timeout);
  }
}
