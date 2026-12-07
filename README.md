# Horizonte Global

Landing institucional da Horizonte Global Imóveis, construída com Next.js App Router, React, TypeScript e CSS. O catálogo e as ofertas comerciais continuam no portal original; as páginas públicas deste projeto não apresentam imóveis fictícios como ofertas reais.

## Requisitos e comandos

Requer Node.js 20.9 ou superior.

```sh
npm install
npm run dev
npm run typecheck
npm run build
npm start
```

`npm run assets` regenera a imagem da intro a partir de `design/casa_serra.svg` e uma prévia local em `.qa/`. O diretório `.qa/` é ignorado pelo Git.

## Rotas

| Caminho | Comportamento |
| --- | --- |
| `/` | Landing institucional com hero fotográfico (zoom suave), lançamentos, diferenciais e apresentação da marca |
| `/#sobre-nos`, `/#diferenciais` | Seções da landing |
| `/equipe` | Perfis ilustrativos, que precisam de aprovação antes de representar pessoas reais |
| `/contato` | Formulário de contato |
| `/novidades` | Newsletter integrada ao Apps Script por `NEXT_PUBLIC_LEADS_URL` |
| `/previa-intro` | Prévia sem indexação da foto do hero |
| `/sobre` | Redireciona para `/#sobre-nos` |
| `/imoveis`, `/busca`, `/imoveis/[slug]` | Redirecionam ao catálogo do portal original |
| `/anuncie` | Redireciona à página de anúncio do portal original |

Redirecionamentos e decisões de conteúdo estão detalhados em `docs/brand-landing.md`. A configuração de captura de emails e privacidade está em `docs/leads.md`.

## Organização

- `src/app`: rotas públicas e metadata.
- `src/components`: seções, formulários, navegação e componentes visuais.
- `src/lib`: conteúdo e configuração do site, equipe, newsletter e integrações.
- `src/styles`: estilos globais e específicos importados por `globals.css`.
- `public`: logos, fotografias, ilustrações e áudio servidos pelo site.
- `scripts`: preparação de assets e verificações locais.

Os estilos aprovados e os assets originais em `design/` devem ser preservados. O catálogo demonstrativo, o formulário de anúncio e a integração `/api/cadastro` foram removidos por não terem consumidores nas páginas atuais; as rotas públicas de compatibilidade continuam redirecionando para o portal original. `docs/code-review.md` registra o levantamento da limpeza.

## Assets e verificações

Para regenerar a imagem otimizada da equipe, forneça o caminho da foto original (não versionada):

```sh
node scripts/prepare-team-image.mjs "C:\caminho\para\foto-original.jpg"
```

`node scripts/check-leads.mjs` valida o contrato da newsletter sem chamadas externas e requer uma versão do Node que forneça `node:module.stripTypeScriptTypes` (por exemplo, Node 24). As verificações de navegador em `scripts/check-intro.mjs` e `scripts/check-leads-browser.mjs` requerem Chrome e um servidor local; a opção `--live` do teste de leads envia cadastros reais e não deve ser usada sem autorização.

Não há lint configurado no `package.json`. O site continua marcado `noindex`; antes de publicar, confirmar domínio definitivo, conteúdo, consentimento/privacidade e estratégia de indexação.
