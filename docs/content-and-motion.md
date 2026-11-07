# Conteúdo e movimento — etapa mock

## Referências e decisões

Fontes visuais: UI já aprovada da Horizonte, captura enviada pelo usuário, `design/DESIGN.md`, consulta ao site atual e inspeção da Mercury no Chrome em 07/11/2026. Refero remoto permaneceu indisponível por assinatura inativa na consulta anterior.

Capturas e observações de scroll: `.qa/references/mercury-*.png` e `mercury-scroll.json`. Foram percorridas posições de 0 a 3400 px. A página ajustou sua altura e, em alguns pontos, a posição final do scroll diferiu da solicitada. Portanto, a coleta confirma os estados observados, sem afirmar o mecanismo interno de implementação.

| Decisão | Origem | Aplicação |
| --- | --- | --- |
| Header transparente que ganha superfície | Captura enviada + inspeção Mercury | Comportamento existente preservado, com vinho institucional ao rolar |
| Texto e painel visual lado a lado | Seção de benefícios observada na Mercury | Painel fotográfico sticky e três etapas de compra, locação e investimento |
| Movimentos discretos | Referência fornecida, registros de animações de 300–670 ms e guia de motion | Reveal de 550 ms, 20 px de deslocamento e delays de até 180 ms |
| Cards de imóveis | Catálogo original da Horizonte + novo sistema visual | Fotos amplas, cantos de 12 px, borda sutil, títulos serifados e preço ilustrativo |
| Sobre nós editorial | Conteúdo do site atual + hierarquia aprovada do novo site | Títulos amplos, fotografia, texto em duas colunas, valores e regiões |
| Paleta e fontes | Decisões anteriores do usuário | Vinho, marfim, dourado; Cormorant Garamond + Manrope |

Os reveals, a sequência das imagens e seus tempos são adaptações propostas, não uma reprodução exata das animações da Mercury.

## Plano implementado de animações

| Elemento | Gatilho | Comportamento | Tecnologia |
| --- | --- | --- | --- |
| Blocos editoriais | Entrada na viewport | Opacidade e deslocamento de 20 px, uma vez, 550 ms | Intersection Observer + CSS |
| Valores de Sobre nós | Entrada na viewport | Reveal com atrasos de 0, 90 e 180 ms | Mesmo componente Reveal |
| Painel narrativo | Etapa cruza a área central da viewport | Crossfade de 550 ms e escala de imagem de 1,04 a 1 em 650 ms | Intersection Observer + CSS sticky |
| Cards | Hover ou foco | Zoom da foto de 1 para 1,035 em 650 ms, borda e seta discretas | CSS |
| Carrossel | Setas, teclado, toque ou trackpad | Scroll horizontal nativo com snap; sem autoplay | CSS scroll-snap + scrollBy |

As seções não usam scroll hijacking ou timers de autoplay; continuam em CSS e Intersection Observer. A intro cinematográfica adicionada depois usa somente GSAP para coordenar entrada, zoom e hero (ver README). A preferência de movimento reduzido elimina o zoom animado e os reveals. O título do hero fica oculto enquanto a tela de entrada está ativa e é revelado ao entrar; sem JavaScript a home fica disponível pelo fallback `noscript`.

## Dados mock

Os cinco imóveis são fictícios, incluindo características, disponibilidade e preços. Os avisos são exibidos na home, no catálogo, em cada card e na página de detalhe. As fotos Unsplash são ilustrativas e não correspondem às localizações mock; a imagem da casa na serra foi fornecida pelo usuário. As fotografias não representam equipe ou sede.

`src/features/properties/types.ts` define o modelo da interface. `data/repository.ts` é o ponto de acesso no servidor. `mock-properties.ts` pode ser substituído por uma integração sem levar o formato de resposta do CMS aos componentes. Não existem credenciais, gravações externas ou backend nesta etapa.

## Proposta futura para Strapi

Strapi é uma boa opção quando a equipe precisa administrar conteúdo e mídia sem editar código. Ele também exige manutenção, atualizações, banco e armazenamento de arquivos; não substitui automaticamente um CRM ou a sincronização de disponibilidade comercial.

- Collection `property`: código, slug único, título, descrição, finalidade, moeda, preço, áreas, quartos, banheiros, vagas, destaque, disponibilidade comercial e relação com região.
- Componente `gallery-image`: arquivo de mídia, alt, legenda e ordem. Guardar dimensões e gerar versões otimizadas para cards e detalhes.
- Collection `region`: nome, slug, país e texto editorial próprio.
- Single type `about-page`: título, introdução, fotografia, história, valores, regiões e SEO.
- Single type `site-settings`: contatos, navegação e informações institucionais verificadas.

Preço e moeda devem ser campos separados, com regras explícitas de precisão. Evitar chamar o campo comercial de `status`: Strapi reserva esse nome ao habilitar Draft & Publish. Usar `availability` para disponível/reservado/vendido/locado e manter o estado de publicação separado.

Na integração: consumir REST no servidor, transformar respostas em `Property`, popular explicitamente mídia/relações necessárias, habilitar Draft & Publish, manter token em variável de ambiente somente no servidor, usar permissões mínimas e revalidar conteúdo publicado via webhook autenticado. Definir estados de indisponibilidade e erros de API antes da troca dos mocks.

Referências oficiais:

- https://docs.strapi.io/cms/api/rest
- https://docs.strapi.io/cms/features/draft-and-publish

Sem instalação, configuração de servidor ou conexão ao Strapi neste marco.

## Revisão de destaques e conteúdo institucional

A seção narrativa anterior foi substituída a pedido do usuário. A referência delimitada é a grade de benefícios da Mercury em “Banking’s been a headache. Now, it’s a head start.”: título amplo, fotografias em duas colunas e textos abaixo. A nova seção adapta essa estrutura para venda e aluguel, usando o dourado claro oficial `#F0D095` e texto vinho. Uma transição de superfície de 560 ms precede a entrada do conteúdo; teclado e movimento reduzido acessam o estado final diretamente.

O carrossel passou a se chamar “Oportunidades de hoje”. A página `/sobre` e os textos do footer agora usam conteúdo institucional original, consultado em https://horizonteglobalnegocios.com.br/sobre e https://horizonteglobalnegocios.com.br/. O endereço centralizado usa a homepage mais recente, pois a página institucional antiga mostrava outro endereço. O selo do provedor Loft não foi reproduzido. A imagem da equipe foi fornecida pelo usuário e seu original foi preservado em `public`.

O catálogo continua fictício. A separação entre fonte de dados, apresentação e configuração institucional foi mantida para a futura integração com o CMS.
