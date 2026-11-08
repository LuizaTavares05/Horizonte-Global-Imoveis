# Levantamento e limpeza do repositório

## Escopo

Revisão estática das rotas, imports dos componentes, dados, estilos, scripts, assets públicos e documentação versionada. Arquivos locais ignorados pelo Git, como `.env.local`, `.qa/`, `.next/`, `.npm-cache/` e `node_modules/`, não foram abertos nem alterados.

## Remoções

| Grupo | Removido | Motivo |
| --- | --- | --- |
| Catálogo demonstrativo | `src/features/properties/`, `SalesRentalHighlights`, `PropertyCard`, `PropertyCarousel`, `PropertyCatalog` e dados mock | A landing usa diferenciais institucionais; nenhum componente do catálogo era importado pelas páginas ativas. |
| Anúncio legado | `PropertySubmissionForm`, `ContactDetails`, `src/lib/enviar-cadastro.ts` e `/api/cadastro` | Não havia página ativa consumindo o fluxo. Consumidores externos do endpoint precisam migrar; as rotas públicas `/anuncie` e de catálogo continuam redirecionando ao portal. |
| Interface antiga | `DemoNotice`, `MountainLandscape`, variantes escuras não usadas de `InternalTheme` e contextos/hooks sem consumidores | As páginas atuais não renderizam avisos de catálogo, decoração de montanhas nem consomem esses contextos. |
| Estilos | Regras de cards e filtros imobiliários, formulário de anúncio, páginas de catálogo e seções antigas | Mantidos os estilos usados por Home, Contato, Equipe, Novidades, intro, newsletter, diferenciais e footer. |
| Scripts e documentos | Geradores de mock, favicon e intro distante; pesquisa de scroll; documentação de catálogo/cadastro/temas aposentados | Não tinham consumidores nem descreviam fluxos ainda presentes. |
| Assets | Oito imagens de imóveis fictícios, variantes 640/960 da foto da intro, foto distante da intro e logos sem referências ativas | Permanecem a imagem efetiva da intro, logos e favicon em uso, fotos da equipe/newsletter, créditos e imagens institucionais referenciadas. |

`scripts/prepare-assets.mjs` agora gera somente `casa-serra-1672.webp`, além da prévia ignorada em `.qa/`. O SVG original em `design/` foi preservado.

## Preservado

- Rotas públicas de compatibilidade (`/sobre`, `/imoveis`, `/busca`, `/imoveis/[slug]` e `/anuncie`), com seus redirecionamentos ao portal original.
- Páginas e integrações atuais: Home, Equipe, Contato, Novidades, intro e newsletter.
- Imagens de equipe, newsletter e intro; logos, favicon e padrões de footer usados; arquivos de design originais.
- Formulário de Contato, que prepara uma mensagem para revisão e envio manual pelo WhatsApp.

## Validação desta limpeza

- Buscas estáticas não encontraram imports ou referências de aplicação para os módulos e assets removidos. Menções restantes a `/api/cadastro` são notas explícitas de remoção nesta documentação.
- TypeScript passou com uma configuração temporária que excluiu apenas `.next/dev/types`; o diretório continha um validador gerado antigo apontando para a rota `/api/cadastro` removida. O `next typegen` atualizou `.next/types`, mas não esse cache de desenvolvimento.
- `git diff --check` e parsing PostCSS dos estilos alterados passaram.
- Não foram executados comandos npm, builds, testes de navegador, envios de formulário ou chamadas externas nesta etapa.
