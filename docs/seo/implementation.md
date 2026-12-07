# SEO e conversão — 08/11/2026

## Domínio público atual

O domínio atual é `https://horizonte-global-imoveis.vercel.app`.
A origem de canonical, Open Graph, hreflang, JSON-LD e sitemap vem de
`src/lib/site.ts`. `SITE_URL` deixou de sobrescrever essa origem, evitando
que uma configuração antiga na hospedagem mantenha URLs incorretas.
A indexação continua exigindo produção e `SEO_INDEXABLE=true`.
As referências a outro domínio e a `SITE_URL` abaixo são histórico da implementação.
Para verificar o domínio atual, use `QA_SITE_URL=https://horizonte-global-imoveis.vercel.app`.
É necessário publicar um novo build para atualizar os metadados pré-renderizados.

## Escopo e referência

O pedido autoriza melhorias na landing institucional pronta. A referência principal é a própria landing e as decisões de `docs/brand-landing.md`: vinho, dourado, fotografia, hierarquia e animação permanecem. A referência de copy é `refero-design/references/copywriting.md`: clareza do serviço, contexto e próximo passo. A consulta ao Refero retornou `NO_SUBSCRIPTION`; não houve referência visual obtida por esse serviço. VS.Brothers, referência documentada do projeto, não pôde ser recuperada nesta execução.

Decisões: preservar o título criativo, explicar serviço e região no texto visível, usar o primeiro CTA para contato e o segundo para o catálogo real, manter o CTA final direto para WhatsApp. Sem depoimentos, urgência, números ou promessas inventadas. A intro e os estilos existentes não foram modificados.

## Implementação

- Título e descrição específicos da home, Contato e Novidades; canonical, Open Graph e Twitter consistentes por página.
- `SITE_URL`: origem HTTPS definitiva da landing. Não é inferida do request nem da URL do portal comercial.
- `SEO_INDEXABLE=true`: libera indexação somente em build de produção e com `SITE_URL` preenchida. O padrão continua sendo revisão com `noindex, follow`.
- `robots.txt` permite rastreamento para que mecanismos consigam ler `noindex`. Em revisão não anuncia sitemap; em produção indexável anuncia o sitemap do domínio configurado.
- Sitemap contém somente `/`, `/contato` e `/novidades`, quando a indexação está habilitada. Sem datas de alteração inventadas, filtros, redirects, prévia ou perfis fictícios.
- `/equipe` é indexável desde dez/2026 (perfis reais). `/previa-intro` mantém sua exclusão.
- JSON-LD na home descreve `Organization` e `WebSite`, com telefone e email já públicos. Endereço omitido porque a auditoria anterior encontrou divergência nas páginas antigas; confirmar antes de usar `RealEstateAgent` com endereço. Sem avaliações, imóveis ou pessoas fictícias no schema.
- Hero e apresentação institucional esclarecem compra, venda e locação em Petrópolis, Itaipava e Araras. Não foram criadas páginas regionais artificiais.
- Contato permite WhatsApp direto sem formulário. No formulário, nome, email, telefone e interesse são obrigatórios. A mensagem continua sendo revisada e enviada manualmente pelo visitante, sem envio automático.
- A foto institucional usa `next/image`, dimensões reais 941×1672 e tamanhos responsivos, preservando a mídia original e o recorte do layout.

## Publicação

1. Domínio informado pela proprietária: `https://horizolteglobalimoveislp.com` (grafia preservada exatamente). O portal continua em `https://horizonteglobalnegocios.com.br`. A consulta pública ao domínio informado não pôde ser concluída pela ferramenta; DNS, HTTPS e publicação continuam pendentes de validação externa.
2. Definir `SITE_URL=https://DOMINIO-DEFINITIVO` e `SEO_INDEXABLE=true` **somente** no ambiente de produção. Rebuild obrigatório: os metadados e o sitemap são pré-renderizados.
3. Em previews/staging, manter `SEO_INDEXABLE=false`; não bloquear o crawler em robots como substituto de `noindex`.
4. Verificar o domínio no Search Console, enviar o sitemap e inspecionar as páginas. Isso exige acesso da proprietária; não foi realizado.
5. Confirmar endereço, CRECI e dados da empresa. Trocar os perfis fictícios antes de considerar indexar `/equipe`.

`site.url` agora usa o domínio informado. `.env.local` foi atualizado apenas nas chaves `SITE_URL` e `SEO_INDEXABLE`, preservando as outras variáveis. O arquivo local é ignorado pelo Git: configurar as mesmas variáveis na hospedagem ao publicar. `.env.example` documenta o domínio e mantém a liberação desabilitada como padrão seguro para novos ambientes.

## Verificação reproduzível

Sem instalar dependências:

```powershell
npm.cmd run build
node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3018
```

Em outro terminal:

```powershell
$env:QA_BASE_URL='http://127.0.0.1:3018'
# Informar a mesma origem de SITE_URL do build, caso configurada.
$env:QA_SITE_URL='https://horizolteglobalimoveislp.com'
$env:QA_INDEXABLE='true'
npm.cmd run check:seo
```

Para um build indexável, usar `QA_INDEXABLE=true` e a origem correspondente em `QA_SITE_URL`. O script apenas lê URLs e verifica status, metadados únicos, canonical, um H1 no HTML inicial, Open Graph/Twitter, JSON-LD, imagem responsiva, robots, sitemap, exclusões, redirects e 404. Não segue redirecionamentos comerciais e não envia formulários.

O teste de revisão usa um build com `SEO_INDEXABLE=false` e `QA_INDEXABLE=false`. Alterar a variável apenas no teste não altera a política do build.

## Evidências desta execução

- Build de produção com TypeScript aprovado.
- `check:seo` aprovado no build de revisão: HTML inicial, metadados únicos, canonical, H1, robots, schema, imagem responsiva, sitemap vazio, exclusões, redirects e 404.
- Após a confirmação do domínio, novo build e `check:seo` aprovados em modo indexável: canonical e Open Graph em `horizolteglobalimoveislp.com`, sitemap com três URLs públicas, robots anunciando esse sitemap e equipe/prévia mantendo `noindex`.
- `check-intro.mjs` aprovado: intro em 1440×810, 1920×1080 e 390×844; áudio, sessão, Escape, movimento reduzido, storage bloqueado e fallback sem JavaScript.
- Teste ampliado de Contato aprovado em 1440, 390 e 320 px: sem overflow, WhatsApp direto, campos opcionais e mensagem preparada localmente sem envio.
- Capturas da home em desktop/mobile e Contato a 320 px inspecionadas visualmente. Evidências locais em `.qa/intro/`, ignoradas pelo Git.
- A primeira execução no navegador restrito não concluiu a conexão CDP; a execução autorizada fora do sandbox passou.

## Medição e próximas decisões

As melhorias são hipóteses de conversão fundamentadas em clareza e redução de campos, não um aumento medido. Medir cliques orgânicos, CTR e contatos em períodos comparáveis após publicação. A preparação da mensagem e o clique no WhatsApp não comprovam envio nem lead qualificado.

GA4 não foi instalado. A integração de newsletter e a atribuição UTM existentes foram preservadas. Antes de integrar analytics, definir consentimento e eventos sem email, telefone, mensagem ou URL de WhatsApp com dados pessoais. Eventos sugeridos: `contact_click`, `whatsapp_click`, `portal_click`, `message_prepare`, `newsletter_success` (somente após resposta confirmada). Não há monitoramento recorrente ou tarefas agendadas configuradas.

LCP, INP, CLS e tráfego orgânico não foram medidos. Não há score ou promessa de posições. A intro ainda merece avaliação de abandono e acessibilidade de entrada em rede lenta; mudar o fluxo visual aprovado exige uma revisão própria.

Fontes oficiais: [Títulos descritivos](https://developers.google.com/search/docs/appearance/title-link), [Dados estruturados locais](https://developers.google.com/search/docs/appearance/structured-data/local-business).

## Atualização — camada 1 (dez/2026)

- **Domínio por variável:** `NEXT_PUBLIC_SITE_URL` (Vercel, ambiente Production) define a origem de canonical, sitemap, Open Graph e dados estruturados. Vazio ou inválido = `https://horizonte-global-imoveis.vercel.app`. Após trocar, fazer redeploy. A antiga `SITE_URL` não é lida.
- **Indexação:** continua exigindo `SEO_INDEXABLE` = `true` (sem aspas) em Production. Recomendado só após o domínio definitivo.
- **Tela de entrada removida (dez/2026):** o hero e todo o conteúdo ficam visíveis desde o primeiro quadro; a foto se revela com zoom e foco sem bloquear (melhor LCP e sem interstitial). Som ambiente só pelo botão, abaixo do WhatsApp. `scripts/check-intro.mjs` e `scripts/check-home-layout.mjs` foram reescritos para esse comportamento (aceitam `CHROME_PATH`).
- **Equipe indexável:** `/equipe` (e versões pt-PT/en) entrou em `publicPages`, sitemap e hreflang.
- **Dados estruturados:** `RealEstateAgent` com CRECI, telefone, email, área atendida (Itaipava, Região Serrana, Centro-Sul Fluminense, Portugal), idiomas e perfis. Endereço fica fora até confirmação e deve ser idêntico ao Google Business Profile.
- **Títulos e descrições:** foco em Itaipava/Petrópolis, Centro-Sul Fluminense, Portugal e lançamento Alverde, nos três idiomas (títulos até ~60 caracteres, descrições até ~160).
- **Verificação:** `scripts/check-seo.mjs` e `scripts/check-i18n.mjs` atualizados e aprovados nos modos revisão, indexável (vercel.app) e indexável com domínio de teste. `scripts/check-intro.mjs` já estava desatualizado em relação à tela de entrada atual (espera um botão único antigo).
