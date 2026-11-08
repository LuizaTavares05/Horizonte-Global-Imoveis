# Captura de emails — Novidades

## Configuração

Copie `.env.example` para `.env.local` e preencha `NEXT_PUBLIC_LEADS_URL` com o endereço `/exec` do Apps Script publicado. O endereço fornecido foi configurado em `.env.local`, ignorado pelo Git. A variável é pública e o Next a incorpora ao bundle no build: alterações exigem reiniciar o servidor de desenvolvimento ou gerar um novo build de produção.

O Apps Script e a planilha ficam fora do repositório. O endpoint legado `/api/cadastro` foi removido junto com o antigo formulário de imóveis; a newsletter atual não depende dele.

## Decisões

- `src/lib/leads.ts` oferece `enviarLead(email, origem, website = '')`, reutilizável por outras landing pages. A origem do formulário atual é `novidades`; outras páginas podem passar `origem` ao componente `NewsletterForm`.
- O envio sai diretamente do navegador, com `POST` e `JSON.stringify`, sem configurar headers ou `mode: no-cors`. O navegador atribui `text/plain;charset=UTF-8` ao corpo string, permitindo ler a resposta JSON sem preflight.
- O componente `LeadAttribution`, montado no layout global dentro de `Suspense`, captura os três UTMs na chegada e nas navegações. Um novo conjunto explícito substitui a campanha anterior; uma URL sem UTMs preserva o conjunto da sessão.
- A chave de sessão é `horizonte.leads.utm.v1`. A leitura e a escrita usam `try/catch`, com fallback em memória quando o armazenamento estiver bloqueado; o email não é gravado no armazenamento do navegador.
- O campo auxiliar antispam fica fora da tela, excluído de leitores de tela, Tab e autofill. Assim como em Contato, está desabilitado para que navegadores e gerenciadores de senha não enviem valores ocultos acidentalmente. O payload mantém `website: ''`, preservando o contrato do Apps Script. A proteção antispam adicional continua dependendo do script externo; o campo desabilitado não é uma barreira contra bots que chamam o endpoint diretamente.
- Um bloqueio por referência impede envios concorrentes antes mesmo da atualização visual do botão. O email permanece no campo em caso de erro; só é limpo após `ok: true`, incluindo respostas com `repetido: true`.
- Há timeout de 20 segundos e nenhuma repetição automática do POST. Erros HTTP, JSON inválido e ausência de configuração não produzem sucesso fictício.

O visual existente foi preservado; `src/styles/leads.css` contém apenas posicionamento do honeypot e apresentação do aviso de privacidade.

## Privacidade — destino temporário

O aviso abaixo do botão aponta temporariamente para `https://horizonteglobalnegocios.com.br/politica-privacidade`, endereço publicado no footer do portal original. Não existe uma rota local de política, e seu conteúdo não foi validado nesta integração. O endereço fica em `privacyPolicyUrl`, no componente do formulário, para substituição pelo destino definitivo.

## Verificações — 08/11/2026

- `npm.cmd run typecheck`: passou durante a implementação.
- `npm.cmd run build`: passou após permitir o download das fontes já usadas no projeto. Uma reexecução final, posterior ao ajuste de filtragem dos campos restaurados da sessão, não foi autorizada; não foi tentada novamente.
- `node scripts/check-leads.mjs`: passou. Valida o contrato, ausência de headers explícitos, UTMs na URL/sessão, navegação, armazenamento bloqueado ou inválido, email repetido, validação, erros e encaminhamento do honeypot. Não faz chamadas externas. Requer Node com `stripTypeScriptTypes` (verificado em Node 24).
- `node scripts/check-leads-browser.mjs --live`: passou no Chrome contra o build local em `http://localhost:3016`. Cobriu navegação da home com UTMs até Novidades sem query string, email inválido, estados de envio/erro, bloqueio de duplo clique e resposta repetida.
- O teste real usou `aceite.horizonte.1794112283233@example.com`: primeiro retorno `{ "ok": true }`, segundo `{ "ok": true, "repetido": true }`. Os dois POSTs levaram origem `novidades` e UTMs `teste`, `cpc`, `aceite`; nenhuma requisição `OPTIONS` foi observada.
- O usuário confirmou na planilha uma única linha, `Envios = 2`, origem e os três UTMs corretos.
- `npm.cmd run lint`: indisponível, pois o projeto não possui script de lint ou ESLint instalado. Nenhuma dependência foi adicionada e o lint não foi substituído por outra checagem.

Sem `--live`, o teste de navegador intercepta os POSTs antes de saírem e verifica apenas as respostas controladas. Com `--live`, faz dois envios reais de um email técnico único. `QA_BASE_URL` e `QA_CHROME` permitem selecionar servidor e navegador. Evidências locais, ignoradas pelo Git: `.qa/leads/browser-results.json` e `.qa/leads/newsletter.png`.
