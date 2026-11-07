# Horizonte Global Imóveis

Site em desenvolvimento com intro, hero, carrossel, destaques de venda/aluguel, catálogo mock e página Sobre nós. Imóveis, valores, localizações e fotografias do catálogo são demonstrativos. A página institucional usa o texto original da empresa e a foto da equipe fornecida.

## Desenvolvimento

Requer Node.js 20.9 ou superior.

```sh
npm install
npm run assets
npm run dev
```

No PowerShell com scripts desabilitados, use `npm.cmd` no lugar de `npm`.

```sh
npm run typecheck
npm run build
npm start
```

As verificações visuais atuais estão em `scripts/check-intro.mjs` e `scripts/check-home-refresh.mjs`, com Chrome instalado no Windows. As capturas e os resultados ficam em `.qa/` (ignorado pelo Git). Só executar com autorização.

- `src/app`: rotas e metadata.
- `src/components`: navegação, seções e elementos reutilizáveis.
- `src/styles/tokens.css`: identidade semântica e valores centralizados.
- `src/lib/site.ts`: contatos e destinos do site atual.
- `src/lib/content.ts`: conteúdo editorial mock de Sobre nós e da seção narrativa.
- `src/features/properties/data`: imóveis mock e funções de acesso aos dados, ponto futuro da integração com Strapi.
- `src/features/properties/components`: cards, carrossel e filtros do catálogo.
- `src/styles/sections.css`: layouts das novas seções e páginas.
- `scripts/prepare-assets.mjs`: gera WebP a partir do PNG embutido no SVG, mantendo os originais em `design`.
- `scripts/prepare-mock-images.mjs`: baixa e otimiza fotografias ilustrativas do Unsplash, somente quando necessário regenerar os arquivos já versionados.

Esta versão está marcada `noindex` para revisão. Antes de publicar: confirmar domínio, destinos, fonte, integração do catálogo e conteúdo; substituir os imóveis fictícios; habilitar indexação e adicionar sitemap, robots e dados estruturados verificados. Não há depoimentos ou indicadores inventados.

A combinação tipográfica em teste é Cormorant Garamond (títulos, pesos 400/500) e Manrope (interface e textos), servida pelo próprio site via `next/font`. A família definitiva ainda depende de revisão visual. O hero mantém as cores naturais da fotografia, com blur transparente nas bordas e escurecimento neutro para legibilidade. A vinheta e o blur periférico são uma interpretação da direção aprovada; não representam uma reprodução inspecionada das animações da Mercury.

## Rotas e validação

- `/`: intro cinematográfica por sessão, hero, carrossel, seção narrativa e CTA.
- `/sobre`: apresentação editorial, valores e regiões, no sistema visual do novo site.
- `/imoveis`: catálogo mock com filtros e estado sem resultados.
- `/imoveis/[slug]`: detalhes dos cinco imóveis fictícios. Slugs desconhecidos retornam 404.
- `/busca`: acesso pelo caminho original; reutiliza o catálogo de `/imoveis`.
- `/anuncie`: primeira versão da apresentação e formulário para proprietários.
- `/contato`: canais da empresa e formulário de contato.

Busca, anúncio e contato foram adaptados na primeira versão descrita em `docs/page-migration.md`. O cadastro de `/anuncie` foi ligado ao Apps Script fornecido pelo usuário; contrato e limites em `docs/cadastro-planilha.md`. Fotos e anexos precisam ser enviados diretamente pelo WhatsApp. O formulário de Contato continua preparando mensagem para WhatsApp. Nenhum build, teste ou envio à planilha foi executado nessa etapa.

O carrossel usa scroll-snap nativo (toque/trackpad), setas e teclas direcionais quando a faixa está em foco. Não tem autoplay. Seções usam CSS e Intersection Observer; a intro usa GSAP. O conteúdo renderizado no servidor continua disponível sem JavaScript, e movimento reduzido desliga reveals e o zoom animado.

O teste da home anterior à intro foi removido por depender de seções descontinuadas. Para o fluxo atual, use `scripts/check-intro.mjs`, que testa a entrada, mesma imagem, enquadramento, áudio, sessão, pular e movimento reduzido. Usa Chrome instalado no Windows, sem dependência adicional. `QA_BASE_URL` seleciona o servidor (padrão da intro: `http://localhost:3001`). Evidências ficam em `.qa/intro/`. Executar npm e navegador depende da autorização do usuário.

## Próxima integração: Strapi

Consulte `docs/content-and-motion.md` para decisões, limitações e proposta de modelos do CMS. O Strapi não está instalado nem conectado nesta etapa.

## Som ambiente da home

O arquivo fornecido `dany_photo-forestbirds-319791.mp3` está em `public/audio/forest-birds.mp3`, sem conversão. Na home cinematográfica, o hook `src/hooks/use-ambient-audio.ts` expõe `start()` e `setMuted(boolean)` e controla uma única instância de áudio, com `preload="none"` e loop. O CTA inicia com fade de 2,5 s; ligar/desligar usa fade de 0,6 s. O volume final é 100% do original, preservando a correção anterior para esta gravação baixa (ajustável em `intro-config.ts`). Não existe áudio sintetizado, pois o MP3 real está disponível.

Só toca no topo da home (`scrollY <= 0`), com fotografia carregada, hero cobrindo a altura visível e aba ativa. A largura total é garantida pelo CSS; a altura aceita tolerância de 1 px para arredondamentos do navegador. Ativar o som leva a página ao topo sem animação para evitar que um pequeno scroll impeça o início. Qualquer scroll para baixo pausa, mesmo que o hero seja maior que a tela. Voltar ao topo retoma se o visitante manteve o som ativado. Sair da aba, sair da página ou desativar o som também pausa. Recarregar começa silencioso. Não usa a porcentagem de interseção do hero, pois em celulares ele pode ser maior que a viewport.

O teste de áudio do hero anterior foi removido por depender da interface antiga. A análise histórica da gravação indicou aproximadamente 61,66 segundos e uma abertura de baixo volume. Para o fluxo atual, a verificação é `scripts/check-intro.mjs`. A audição no dispositivo do visitante ainda precisa ser confirmada.

## Intro cinematográfica — fluxo completo

A home abre com logo oficial, “Entre no seu novo horizonte” e um único botão: “Venha viver essa experiência”, sem ícone. Foram removidos os botões de pular e de entrar sem som. A cena usa a foto original próxima da casa desde o início: a mesma instância e o mesmo arquivo permanecem no fundo quando header e hero aparecem, sem crossfade ou troca de perspectiva. A prévia estática continua em `/previa-intro`.

- Fonte preservada: `public/images/casa_serra_distante.svg`.
- Asset atual: `public/images/casa-serra-1672.webp`, a foto original da home. O SVG e o WebP da vista distante permanecem preservados, sem uso na intro atual.
- Conversão isolada: `node scripts/prepare-intro-image.mjs` (sem instalar dependências).
- Orquestração: `src/components/sections/home-intro.tsx`.
- Cena compartilhada: `src/components/sections/home-intro-scene.tsx`.
- Áudio: `src/hooks/use-ambient-audio.ts`.
- Estilos: `src/styles/intro.css` e início de `src/styles/sections.css`.
- Configuração: `src/lib/intro-config.ts` — `zoom` (exposto como `--zoom`), `breathScale`, `position`, `timing`, `volume` e `audio`.

A foto tem 1672 × 941 px. A respiração parte de escala 1,02 para 1; a transição aproxima suavemente até 1,08, preservando a nitidez e o enquadramento da home anterior. O canvas mantém a proporção e usa recorte horizontal central em desktop e de 57% em mobile. A altura acompanha o hero, inclusive após o carregamento das fontes. Ao concluir, a cena deixa de ser fixa e acompanha a rolagem do hero sem trocar de imagem. O blur é transparente, só nas laterais, com máscara que deixa os primeiros 112 px superiores limpos e cresce depois; o header não recebe backdrop blur nesta home. `will-change` só fica ativo durante respiração/zoom e é retirado ao concluir.

Uma timeline GSAP coordena: saída em 0,6 s, zoom de 2,4 s com sobreposição de 0,3 s, redução da vinheta, header com 16 px de entrada e hero com stagger de 0,08 s. Com movimento reduzido, a imagem já fica no enquadramento final e a entrada usa apenas fade curto. Mudar a preferência ou redimensionar durante a transição finaliza a cena com segurança.

`sessionStorage.serra_intro_seen` registra a experiência com try/catch. Recarregar na mesma sessão ou pular aplica o estado final silencioso; uma nova sessão mostra a entrada. Se o armazenamento estiver bloqueado, a intro continua utilizável, sem persistência. A rolagem fica travada até o fim; o conteúdo abaixo fica `inert`, Tab permanece nos controles e Escape pula. Ao entrar, o foco vai para o título da home. Um fallback `noscript` mantém a home acessível sem JavaScript.

O MP3 só é solicitado após ação com som. O CTA único inicia a aproximação e o áudio; o controle redondo de 46 px aparece apenas ao concluir e permite silenciar. Escape continua como saída acessível de teclado, sem botão visível adicional. GSAP é a única dependência adicionada para este fluxo. Não foram instalados Motion ou plugins de GSAP.

### Arquivos desta implementação

Criados: `src/lib/intro-config.ts`, `src/hooks/use-ambient-audio.ts`, `src/components/sections/home-intro-scene.tsx`, `src/styles/intro.css` e `scripts/check-intro.mjs`.

Alterados: `src/components/sections/home-intro.tsx`, `src/components/sections/hero.tsx`, `src/app/page.tsx`, `src/app/previa-intro/page.tsx`, `src/styles/globals.css`, `src/styles/sections.css`, `src/styles/tokens.css`, `package.json`, `package-lock.json`, `README.md` e `docs/content-and-motion.md`.

Controles principais em `src/lib/intro-config.ts`: `zoom` muda a aproximação; `breathScale` controla a respiração; `position` define o recorte responsivo; `timing` controla as durações; `volume`, `audioFadeIn` e `audioFadeToggle` controlam o som; `audio` muda o caminho do MP3. O volume atual é 1; para o valor de 35% do prompt, use `volume: 0.35`.

Validação desta etapa: build/TypeScript e teste focado no Chrome passaram em 1440×810, 1920×1080 e 390×844, cobrindo imagem única, entrada com/sem áudio, pausa no scroll, reativação, sessão, pular, teclado, movimento reduzido, storage bloqueado e fallback sem JavaScript. O ajuste final que substitui a reserva de gutter por compensação de padding não foi recompilado/retestado, pois a execução adicional do build foi recusada. As capturas em `.qa/intro/` representam o estado imediatamente anterior a esse último ajuste. A resolução de 1672×941 da imagem limita a nitidez em zoom alto; não houve geração ou substituição do asset.

Revisão posterior: CTA único, foto original, zoom de 1,08 e blur apenas lateral foram implementados sem executar npm, build ou navegador, conforme a preferência do usuário. O teste focado foi atualizado para o novo contrato, mas ainda não foi executado. As capturas e os resultados anteriores não validam esta revisão.

Na revisão seguinte, a paisagem da entrada passa a ter blur completo de 14 px (`initialBlur` em `intro-config.ts`). Ao clicar, o blur diminui até zero durante os mesmos 2,4 s da aproximação. Logo, frase e botão ficam em uma camada separada e nítida. A frase é “Deixe a paisagem se revelar.”. Ao concluir, só o blur lateral da home permanece; o header continua sem blur. Sessões já vistas abrem nítidas; com movimento reduzido a nitidez é aplicada diretamente, preservando apenas o fade. Sem execução de npm ou navegador para esta revisão.

## Revisão institucional e destaques

- Carrossel preservado com os dizeres “Oportunidades de hoje” e “Imóveis em destaque”.
- A antiga seção narrativa foi substituída por `sales-rental-highlights.tsx`: grade de duas colunas inspirada na seção de benefícios da Mercury, com destaques de venda e aluguel. O fundo transiciona do vinho para `#F0D095` ao entrar na viewport; o texto aparece em vinho após os 560 ms da mudança de superfície. Esse tempo pertence à transição visual, não a um carregamento mínimo da página. Movimento reduzido e foco por teclado mostram o estado final diretamente.
- Os links de venda/aluguel abrem `/imoveis?finalidade=venda` e `/imoveis?finalidade=aluguel`, com o filtro correspondente selecionado.
- `/sobre` é uma rota independente, com os dizeres da página institucional original e a foto real fornecida da equipe. O arquivo original `public/WhatsApp Image 2026-11-07 at 02.38.03.jpeg` foi preservado; a versão otimizada está em `public/images/equipe-horizonte-global.webp` e pode ser regenerada com `scripts/prepare-team-image.mjs`.
- Footer completo com apresentação institucional, navegação, suporte, CRECI, telefone, WhatsApp, email e endereço. Dados centralizados em `src/lib/company.ts`, usando o endereço da homepage original (o rodapé antigo da página Sobre tinha outro endereço). Não foi migrado o selo da plataforma Loft, pois ele não comprova certificação do novo site.
- Overflow: a cena deixa de usar `100vw` no estado final e usa a largura do seu container; a home e o documento usam `overflow-x: clip`, preservando o scroll interno do carrossel.
- Carregamento: a entrada aguarda somente o decode da foto e `document.fonts.ready`, sem timer mínimo. Fontes seguem com preload e fallback ajustado via `next/font`; o painel inicial evita mostrar a troca de fonte. Reveals não escondem conteúdo que já estava na viewport ao hidratar. Não foram medidas métricas de carregamento nesta revisão.

Estilos novos em `src/styles/institutional.css`. Imóveis e preços permanecem mock; o texto institucional e a foto da equipe agora vêm dos materiais reais da empresa.

O header acompanha a superfície da seção marcada com `data-header-surface="light"`: quando ela cruza a linha abaixo do header fixo, fundo passa a `#F0D095`, links ficam vinho e o CTA usa vinho/marfim. Ao passar do fim da seção, o header retorna ao vinho; o mesmo funciona ao rolar para cima e em posições restauradas. A observação usa Intersection Observer e é recalibrada ao redimensionar, sem listener de scroll. O menu mobile acompanha as cores. A logo conserva o SVG e suas cores originais sobre uma base vinho discreta. As transições duram 560 ms e respeitam movimento reduzido. Essa revisão específica do header não executou npm ou validação de navegador.

Revisão das marcas: as versões transparentes oficiais agora estão em `public/brand/logo-horizonte-global-fundo-escuro.svg` e `logo-horizonte-global-fundo-claro.svg`, centralizadas em `brandLogos` (`src/lib/site.ts`). A versão escura é usada sobre vinho, na entrada e no footer; a clara aparece quando o header fica bege. A base vinho atrás da logo no estado claro foi removida. As duas imagens usam a mesma proporção e alternam por opacidade, sem filtros ou alteração interna dos SVGs. O preparador de fotografias preserva esses arquivos oficiais.

As setas do carrossel ficam à esquerda e à direita dos cards, alinhadas ao centro das fotografias. No desktop ocupam colunas internas, sem avançar para fora da página; no celular sobrepõem as bordas das fotos para manter a largura dos cards. Teclado, toque, estados desabilitados e contador foram mantidos. Esta revisão não executou npm ou navegador.

## Tema global da home por seção

`src/components/theme/home-theme.tsx` passa a controlar um único canvas para a home. Os blocos deixam de pintar fundos diferentes: header, carrossel, destaques, apresentação, CTA e footer compartilham o fundo e os tokens de texto/borda. Quando o tema muda, a tela inteira muda em 560 ms, incluindo qualquer trecho das seções vizinhas que ainda esteja visível.

Os gatilhos são atributos `data-theme-trigger="dark"` ou `"light"`. A última seção a cruzar uma linha a 55% da altura da viewport define o tema, com espaço mínimo abaixo do header. Hero/carrossel usam vinho; destaques de venda/aluguel acionam o fundo claro `#DEB67A`, mantido na apresentação seguinte. O retorno ao vinho ocorre no CTA “Seu próximo capítulo / Todo novo horizonte começa com você” e continua no footer. O mesmo cálculo funciona ao subir, saltar para âncoras e restaurar uma posição. Intersection Observer e Resize Observer atualizam o estado sem um listener de scroll. Ao sair da home, o atributo global é limpo e as outras rotas mantêm sua apresentação.

O header consome o mesmo contexto (`useHomeSurface`), em vez de observar a seção separadamente. As variantes transparentes da logo alternam junto com o tema; o footer também está preparado para o fundo claro. Sobre fotografias, tags e legendas mantêm contraste próprio. O efeito local anterior dos destaques (timer e opacidade) foi removido. Movimento reduzido aplica as cores diretamente.

Estilos em `src/styles/home-theme.css`. Para alterar o fluxo de cores, mude os atributos dos blocos em `src/app/page.tsx` e nos componentes de seção. Para alterar as paletas, use os tokens, sem mudar as cores internas dos SVGs.

A logo do header usa 224 px no desktop, 200 px em tablets e 176 px no celular. A intro usa `--intro-logo-width`, com até 280 px no desktop, 190 px no celular e 140 px em telas de até 650 px de altura. `--header-logo-width` e `--header-height` centralizam as medidas; espaçamentos das páginas internas, menu mobile e máscara do blur acompanham a altura do header. O menu compacto é usado até 1200 px, evitando apertar os cinco links com a logo maior. Os SVGs oficiais conservam proporções e cores.

Validação anterior do tema global (antes da troca para `#DEB67A`, do novo gatilho do CTA e da ampliação adicional das logos): build/TypeScript passaram. O modo `--theme` de `scripts/check-home-refresh.mjs` verificou os gatilhos nos dois sentidos, a sincronização do header, as cores do canvas/textos, os tamanhos da logo e a ausência de overflow nas larguras de 320 a 1920 px. A navegação para `/sobre` removeu o tema global da home corretamente. Resultados em `.qa/home-refresh/global-theme-results.json`; capturas `global-light-1440.png`, `global-light-390.png` e `global-dark-return.png` revisadas visualmente. O script foi atualizado para a revisão atual, mas não foi executado; npm/build e validação visual não foram repetidos nesta revisão.

Validação desta revisão: build/TypeScript passaram. O teste `scripts/check-home-refresh.mjs` confirmou ausência de overflow horizontal na home/rodapé em 1920, 1440, 1280, 1100, 820, 390 e 320 px; fundo `rgb(240,208,149)` e texto `rgb(60,0,9)` nos destaques; quatro cards de destaques; foto real e texto original em `/sobre`; filtros via URL (3 exemplos de venda e 2 de aluguel); fontes carregadas antes de liberar a entrada. Capturas e resultados em `.qa/home-refresh/`. Não foram medidos Core Web Vitals, latência de rede ou tempo de carregamento em dispositivos reais.
