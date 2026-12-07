# Página Equipe

Rota: `/equipe`. O menu compartilhado, incluindo o footer e a navegação mobile, aponta para `/equipe#conteudo`.

## Referência e composição

A referência fornecida é [Consultores — VS.Brothers](https://www.vsbrothers.pt/agent-list-sidebar-left/). Foram adaptadas a apresentação institucional e a listagem com retratos, nomes, funções e biografias curtas. Não foram copiados nomes, fotografias, credenciais ou textos dos profissionais da referência.

A identidade visual continua sendo a da Horizonte: `InternalTheme variant="light"`, fundo marfim com atmosfera dourada, header claro, tipografia Cormorant/Manrope, textos vinho e superfícies off-white. A coluna de apresentação fica à esquerda e os perfis em um grid de duas colunas à direita. Até 1000 px, a apresentação passa para cima; até 600 px, os cards ficam em uma coluna. A página não usa montanhas.

Os perfis são reais: nove profissionais (Maicon e Eduardo primeiro). Com número ímpar de perfis, o último card fica centralizado abaixo dos dois de cima. As fotos vêm de `public/images/corretores/` (originais, associados pelo nome do arquivo) e foram otimizadas para `public/images/team/<id>.webp` (960×1280, WebP). As biografias aparecem completas e todos os cards têm a mesma altura (`grid-auto-rows: 1fr`). Apenas o card do Maicon Gonçalves mantém botões de Instagram e WhatsApp; os demais mostram só foto, nome, cargo e descrição. Os links do Maicon ficam em `src/lib/team.ts` e hoje usam os canais oficiais da empresa até a confirmação dos canais pessoais.

A foto institucional da seção Quem nós somos (home) é `public/images/equipe-horizonte-global-2026.webp`, gerada a partir de `public/images/corretores/equipe.jpg.jpeg` (foto inteira, 16:9).

## Arquivos

- `src/app/equipe/page.tsx`: estrutura, metadados e cards.
- `src/lib/team.ts`: ids, nomes, imagens e contatos (só Maicon). Cargos e biografias ficam em `messages/*.json` → `team.members`.
- `src/styles/team.css`: grid, retratos, sidebar e responsividade.
- `src/components/ui/consultant-contact-icon.tsx`: ícones vetoriais de Instagram, WhatsApp, email e telefone.
- `public/images/team/*.webp`: retratos otimizados dos profissionais.

As imagens são servidas por `next/image`, com `sizes`, dimensões explícitas e carregamento sob demanda dos retratos abaixo da primeira linha. Não há dependências ou serviços externos novos para exibir a equipe.

Verificação desta edição: leitura estática de imports, rotas, assets, estrutura de headings, links e estilos; retratos gerados revisados visualmente. Não foram executados build, servidor ou testes de navegador nesta edição.
