# Página Equipe

Rota: `/equipe`. O menu compartilhado, incluindo o footer e a navegação mobile, aponta para `/equipe#conteudo`.

## Referência e composição

A referência fornecida é [Consultores — VS.Brothers](https://www.vsbrothers.pt/agent-list-sidebar-left/). Foram adaptadas a apresentação institucional e a listagem com retratos, nomes, funções e biografias curtas. Não foram copiados nomes, fotografias, credenciais ou textos dos profissionais da referência.

A identidade visual continua sendo a da Horizonte: `InternalTheme variant="light"`, fundo marfim com atmosfera dourada, header claro, tipografia Cormorant/Manrope, textos vinho e superfícies off-white. A coluna de apresentação fica à esquerda e os perfis em um grid de duas colunas à direita. Até 1000 px, a apresentação passa para cima; até 600 px, os cards ficam em uma coluna. A página não usa montanhas.

Os perfis são fictícios, conforme solicitado, com indicação na contagem de perfis e nos textos alternativos das imagens. Os cards seguem a captura fornecida: retrato horizontal, nome em Manrope, função, biografia limitada visualmente a duas linhas e ícones circulares na base. Instagram fica à esquerda; email e telefone, à direita. Por solicitação do usuário, esses três links apontam temporariamente para o próprio card (`#consultor-ID`), sem contatos ou redes sociais inventados. O botão de contato da apresentação lateral continua levando ao Contato real da Horizonte.

## Arquivos

- `src/app/equipe/page.tsx`: estrutura, metadados e cards.
- `src/lib/team.ts`: nomes, funções, biografias e caminhos das imagens.
- `src/styles/team.css`: grid, retratos, sidebar e responsividade.
- `src/components/ui/consultant-contact-icon.tsx`: ícones vetoriais de Instagram, email e telefone.
- `public/images/team/*.png`: os quatro retratos gerados.
- `public/images/team/credits.json`: ferramenta e conjunto de prompts de geração.

As imagens são servidas por `next/image`, com `sizes`, dimensões explícitas e carregamento sob demanda dos retratos abaixo da primeira linha. Não há dependências ou serviços externos novos para exibir a equipe.

Verificação desta edição: leitura estática de imports, rotas, assets, estrutura de headings, links e estilos; retratos gerados revisados visualmente. Não foram executados build, servidor ou testes de navegador nesta edição.
