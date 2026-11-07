# Revisão estática e limpeza — 07/11/2026

Escopo: leitura do código, pesquisa de referências, comparação de arquivos por SHA-256 e inspeção do diff. Não foram executados scripts do projeto, npm, build, testes, navegador ou deploy. Os achados abaixo não foram reproduzidos em runtime.

## Pendências encontradas

| Prioridade | Arquivo | Evidência e efeito | Ação recomendada |
| --- | --- | --- | --- |
| P1 | `src/lib/site.ts`, `src/components/sections/site-footer.tsx` | Links apontam para `/anuncie`, `/contato`, `/favoritos`, `/comparar` e `/politica-privacidade`, mas essas rotas não existem no projeto. Ao substituir o site no mesmo domínio, podem deixar de funcionar. | Definir destinos e migração antes do deploy. |
| P1 | `src/components/sections/home-intro.tsx:121`, `src/styles/intro.css:20` | A entrada aguarda `photo.decode()` e `document.fonts.ready`; o painel permanece oculto enquanto não estiver pronto. Não há timeout para uma requisição que permaneça pendente. Escape é o escape de teclado implementado. | Propor fallback para carregamento demorado e acesso independente ao conteúdo, preservando o fluxo visual aprovado. |
| P2 | `scripts/prepare-team-image.mjs:5` | O original `public/WhatsApp Image 2026-11-07 at 02.38.03.jpeg` referenciado pelo preparador não está no repositório inspecionado. | Recuperar o original ou tornar a origem um argumento documentado; o WebP usado pelo site foi preservado. |
| P2 | `src/app/previa-intro/page.tsx:12` | A prévia faz preload da imagem distante, mas `HomeIntroScene` usa a imagem próxima em `introConfig.image`. | Alinhar preload, descrição e propósito da prévia em uma revisão funcional. |
| P2 | `src/features/properties/format.ts`, `src/app/imoveis/[slug]/page.tsx` | A imagem grande da primeira propriedade usa o arquivo 1672×941, mas o elemento declara 1200×800 para todas as propriedades. | Definir dimensões conforme a mídia, preservando o recorte desejado. |
| P2 | `public/images/equipe-horizonte-global.webp` | Arquivo de 2.579.746 bytes usado na página institucional. | Preparar variantes responsivas a partir de uma fonte confirmada e revisar qualidade visual. |
| P3 | `scripts/check-home-refresh.mjs` | URL `http://localhost:3001` e caminho do Chrome fixos. | Parametrizar antes de integrar o teste ao CI. |

O `noindex` e os imóveis mock permanecem deliberadamente preservados. Mudanças de SEO, navegação e experiência não foram incluídas nesta limpeza.

## Limpeza aplicada

- Removido `design/logo-horizonte-global.svg`, idêntico por SHA-256 a `public/brand/logo-horizonte-global-fundo-escuro.svg`; a versão usada pelo site permanece.
- Removido `public/brand/logo-horizonte-global-fundo-vinho.svg`, sem referências e idêntico ao original preservado em `design/logo-horizonte-global-fundo-vinho.svg`.
- Removidos `scripts/check-browser.mjs` e `scripts/check-hero-audio.mjs`: dependiam, respectivamente, da seção narrativa removida e do controle de áudio do hero antigo. Preservados os testes atuais de intro e home.
- Removidos estilos sem consumidores da seção narrativa (`approach`, `story-step`, `image-caption`) e do rodapé antigo (`footer`).
- Atualizado README para os testes preservados.
- Ampliado `.gitignore` para caches, builds, relatórios, logs, segredos locais, configurações pessoais e temporários. Mantidos versionáveis exemplos de ambiente, lockfile, documentação, fontes e assets usados.

As duas logos oficiais clara/escura e os tamanhos diferentes de fotografias não são duplicatas. Fontes de design e scripts de preparação foram preservados. Caches locais existentes não foram apagados; permanecem ignorados.

## Limites da validação

Foi feita somente conferência estática das referências removidas, regras de ignore e diff. Não houve validação visual ou funcional nesta revisão. Nenhum commit ou push foi executado.
