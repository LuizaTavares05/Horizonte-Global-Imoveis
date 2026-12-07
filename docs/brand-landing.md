# Landing page institucional da Horizonte Global

## Direção e referências

A pedido do usuário, o site passa a apresentar a marca. A referência [VS.Brothers](https://www.vsbrothers.pt/) orienta a prioridade dada à apresentação institucional, equipe e diferenciais; não foram copiados seus textos, prêmios ou métricas. O layout e as animações da Horizonte são a referência visual principal. `design/DESIGN.md` contribui apenas com a contenção de efeitos e a hierarquia por superfícies, sem importar fontes ou cores.

Decisões confirmadas: reunir apenas Sobre nós na home, manter Contato como página independente e encaminhar serviços comerciais para `https://horizonteglobalnegocios.com.br`. A navegação atual é Home, Equipe, Contato e Novidades; a nova página está descrita em `docs/novidades.md`.

## Estrutura preservada

- `HomeIntro` (dez/2026): sem tela de entrada. Hero visível desde o primeiro quadro; a foto aparece com prévia borrada e se revela com zoom suave e foco (GSAP, `introConfig.timing.zoom`). Som ambiente opcional pelo botão abaixo do WhatsApp; movimento reduzido mostra o quadro final.
- Hero, carrossel horizontal, seção editorial clara, bloco de texto em duas colunas, CTA e footer mantêm a ordem e os estilos base.
- `HomeTheme` mantém o fundo vinho fixo. Não há observadores de seção ou mudança de tema ao rolar ou focar elementos.
- As seções após o hero alternam uma camada vinho translúcida nas posições pares. Hoje, Diferenciais e o CTA ficam normais, e Sobre nós recebe a camada. O efeito é um pseudo-elemento isolado atrás do conteúdo, sem alterar o fundo da página, a opacidade de textos/fotos ou as interações. A intensidade fica em `--home-section-overlay`, em `brand-landing.css`.
- O header é independente do fundo da página: use `<Header surface="dark" />` ou `<Header surface="light" />`. Suas cores ficam em `src/styles/header.css`, sem consumir os contextos de página. A home e Contato escolhem `dark`; Equipe escolhe `light`.
- O carrossel apresenta quatro diferenciais reais de atendimento no lugar do catálogo fictício. Mantém scroll-snap, botões, teclado e contador.
- Sobre nós apresenta título, textos, valores e história expansível na coluna esquerda, com a foto original na direita. No celular, o conteúdo passa para uma coluna. A decoração de montanhas foi removida da landing.
- Contato preserva o formulário que prepara a mensagem para revisão e envio manual pelo WhatsApp, com assuntos institucionais.
- Links diretos para seções abrem o conteúdo solicitado normalmente (não há tela de entrada).
- O footer compartilhado ocupa toda a largura. Usa `public/brand/footer-pattern-escuro.svg` em fundos escuros e `public/brand/footer-pattern-claro (1).svg` no contexto `light`, em repetição de 280 px. O copyright fica em uma faixa sólida. Os padrões do usuário foram preservados.

## Conteúdo e manutenção

| Arquivo | Responsabilidade |
| --- | --- |
| `src/lib/content.ts` | História, valores, equipe e diferenciais |
| `src/lib/site.ts` | Nome, descrição, navegação e URL do portal original |
| `src/lib/company.ts` | Dados institucionais e de contato |
| `src/components/sections/hero.tsx` | Chamadas da abertura |
| `src/components/sections/brand-carousel.tsx` | Diferenciais no carrossel existente |
| `src/components/sections/brand-about.tsx` | Sobre nós e equipe na home |
| `src/styles/brand-landing.css` | Adaptações dos novos conteúdos às estruturas existentes |

## Destinos

| Origem | Destino |
| --- | --- |
| Seção Sobre nós na home | `/#sobre-nos` |
| Seção Diferenciais na home | `/#diferenciais` |
| Equipe no menu | `/equipe#conteudo` |
| `/sobre` | `/#sobre-nos` |
| `/imoveis`, `/busca`, `/imoveis/[slug]` | Portal original, `/busca` |
| `/anuncie` | Portal original, `/anuncie` |
| Contato no menu | `/contato#conteudo` |
| Novidades no menu | `/novidades#conteudo` |

Redirecionamentos são temporários (307). Não se convertem slugs fictícios nem filtros locais em parâmetros do catálogo real. Botões para o portal abrem nova aba com `noopener noreferrer`. Os links de seção e Contato permanecem na mesma aba.

O catálogo demonstrativo, o formulário de anúncio e o endpoint `/api/cadastro` foram removidos: não havia páginas públicas atuais usando esses fluxos. Os redirecionamentos para o portal original continuam ativos. Caso algum consumidor externo ainda use `/api/cadastro`, ele precisará migrar para a integração vigente antes de ser reativado.

Antes da publicação, configurar `site.url` com o domínio efetivo desta landing, diferente do portal original. Esse valor já era usado para metadados e permanece preservado nesta edição local. A revisão continua com `noindex`, conforme a configuração existente.

## Verificação desta versão

- TypeScript e build de produção passaram.
- Verificação local no Chrome em 1440, 820, 390 e 320 px: sem overflow horizontal, links diretos para Sobre nós, retorno de Contato para a seção, carrossel por botões e teclado, história expansível e menu/Escape.
- A landing não apresenta cards mock de imóveis nem decoração de montanhas.
- Formulário de Contato preparou corretamente a mensagem para o WhatsApp. Nenhuma mensagem foi enviada e a planilha não foi acionada.
- Confirmados os cinco redirecionamentos por status 307 e cabeçalho `Location`, sem seguir as rotas externas.
- Conteúdo disponível sem JavaScript; nenhuma exceção de JavaScript na verificação da landing.
- `scripts/check-intro.mjs` passou em 1440×810, 1920×1080 e 390×844: animação, áudio, sessão, teclado/Escape, movimento reduzido, armazenamento bloqueado e fallback sem JavaScript.
- Capturas de desktop e mobile revisadas visualmente. Evidências locais ignoradas pelo Git: `.qa/brand/results.json`, capturas em `.qa/brand/` e `.qa/intro/flow-results.json`.

A verificação cobre a edição local. Não houve publicação nem teste de envio nos formulários do portal original.
