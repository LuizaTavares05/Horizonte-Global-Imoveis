# Contextos visuais das páginas internas

> Histórico da versão com páginas internas de catálogo. A estrutura atual está em `docs/brand-landing.md`: Sobre nós foi incorporado à home e os acessos comerciais redirecionam ao portal original. O script `check-internal-themes.mjs` corresponde à versão anterior e não valida a landing atual.

## Referências e escopo

Direção atual aprovada pelo usuário: **Champagne Editorial** no corpo de `light` e fundo vinho nas variantes escuras. `light` e `dark` usam header marfim `#F9EBDA`; `dark-2` usa header dourado claro `#F0D095`. A captura editorial fornecida orienta as montanhas e a composição; `design/DESIGN.md` contribui com profundidade por superfícies e contenção de efeitos. A paleta e as fontes permanecem as da Horizonte.

O contexto interno é independente de `HomeTheme` e `PageTheme`. Não há escrita em `html`, `body`, storage ou `data-home-theme`. O header mantém o contexto da home como fallback quando não há um contexto interno. O CSS novo usa apenas seletores com escopo `.internal-theme` e classes decorativas utilizadas nessas páginas.

Aplicações iniciais: `/sobre` (light), `/imoveis` e `/busca` (dark), `/anuncie` (dark-2). Contato permanece no tema existente. Os textos, metadados, imagem institucional, dados do catálogo e a lógica de busca foram preservados.

## Uso

```tsx
import { InternalTheme } from '@/components/theme/internal-theme';
import { MountainLandscape } from '@/components/decorative/mountain-landscape';

<InternalTheme variant="light">
  <Header solid />
  <main id="conteudo">
    <section className="internal-landscape-section">
      <div className="internal-landscape-content">{/* conteúdo */}</div>
      <MountainLandscape />
    </section>
  </main>
  <SiteFooter />
</InternalTheme>
```

Use `variant="dark"` para o corpo vinho com header marfim ou `variant="dark-2"` para o corpo vinho com header dourado. As montanhas são opcionais; o tema não as adiciona automaticamente.

## Paleta oficial

Os valores são declarados no wrapper em `src/styles/internal-themes.css`; os canais RGB permitem transparências sem alterar as cores-base.

| Nome | Hexadecimal | RGB | Token |
| --- | --- | --- | --- |
| Vinho profundo | `#3C0009` | `60, 0, 9` | `--brand-burgundy` |
| Dourado claro | `#F0D095` | `240, 208, 149` | `--brand-gold-light` |
| Dourado médio | `#DEB67A` | `222, 182, 122` | `--brand-gold-medium` |
| Dourado escuro | `#CCA260` | `204, 162, 96` | `--brand-gold-deep` |
| Marfim | `#F9EBDA` | `249, 235, 218` | `--brand-ivory` |
| Bronze | `#B78859` | `183, 136, 89` | `--brand-bronze` |

O token de degradê preserva os três dourados oficiais e é usado nas ações do contexto escuro. As ações sobre o corpo claro usam vinho e texto marfim. Variações auxiliares incluem o off-white `#FFF8EE`, superfícies vinho `#4B1018`/`#582029` e misturas da paleta para labels e bordas. Labels claros usam bronze misturado ao vinho para manter contraste; o bronze oficial permanece intacto no token-base.

## Tokens semânticos

`--page-background`, `--page-atmosphere`, `--header-background`, `--header-text`, `--header-active`, `--header-hover`, `--header-cta-border`, `--surface-primary`, `--surface-secondary`, `--text-primary`, `--text-secondary`, `--label-color`, `--border-subtle`, `--accent-primary`, `--button-background`, `--button-text`, `--mountain-back`, `--mountain-middle` e `--mountain-front`.

Uma ponte de variáveis `--color-*`, limitada ao wrapper, permite que os componentes existentes consumam a nova paleta sem alterações em seus estilos globais. O header usa marfim nas variantes `light` e `dark`, e dourado claro em `dark-2`, com logo de fundo claro. O footer acompanha a cor do corpo. A família Cormorant/Manrope permanece inalterada.

## SVG de montanhas

`MountainLandscape` contém três paths Bézier originais, editáveis e sem imagens embutidas, filtros ou recursos externos. A geometria é compartilhada; cores e opacidades acompanham o fundo claro ou vinho. A composição é uma interpretação decorativa do relevo serrano, não uma representação geográfica exata.

O SVG é estático, absoluto, não focalizável, `aria-hidden`, com `pointer-events: none` e proporção preservada por `viewBox`/`preserveAspectRatio`. Uma máscara suaviza a transição para o fundo. Não há parallax, imagens novas, dependências ou downloads de mídia adicionados pela decoração.

## Verificação reproduzível

Com o servidor local em execução:

```powershell
$env:QA_BASE_URL = 'http://127.0.0.1:3015'
node scripts/check-internal-themes.mjs --baseline
# Fazer as alterações de tema depois de registrar a baseline.
node scripts/check-internal-themes.mjs
```

`QA_CHROME` permite informar outro caminho para o Chrome. As evidências ficam em `.qa/internal-themes/before` e `after`, ignoradas pelo Git. O script só lê páginas e exercita a busca local; não envia formulários comerciais ou dados à planilha.

A comparação da home cobre topo, seção clara e retorno ao vinho, em 1440, 820 e 390 px. Compara pixels e dimensões, registrando uma exceção apenas para diferenças confinadas aos quatro pixels da barra de rolagem nativa do Chromium. As capturas originais e hashes são preservados.

As páginas internas são verificadas em 1440, 820, 390 e 320 px: cores, logos, três paths decorativos, overflow, foco por teclado, menu/Escape, história expansível, busca/reset e finalidade pela URL. Também são verificados contraste dos pares principais, HTML disponível sem JavaScript e navegação entre contextos e home.

O contraste automatizado considera fundos-base e extremos da paleta; não substitui uma auditoria completa de acessibilidade. As verificações não medem Core Web Vitals de usuários reais, rankings ou performance em dispositivos físicos. O fluxo cinematográfico é coberto adicionalmente por `scripts/check-intro.mjs`.

## Resultados da implementação inicial — 07/11/2026

Os resultados abaixo registram a implementação inicial, com corpo e header vinho na busca. Os ajustes posteriores, incluindo a restauração do corpo vinho com header marfim, foram revisados estaticamente; as expectativas do script foram atualizadas, sem nova execução de build ou navegador neste ajuste.

- `npm.cmd run typecheck`: passou.
- `npm.cmd run build`: passou, incluindo TypeScript e geração das rotas.
- `node scripts/check-internal-themes.mjs`: passou em nove estados da home e oito combinações de página interna/largura; nenhuma exceção de JavaScript.
- Oito capturas da home são idênticas pixel a pixel. No topo de 390 px, o conteúdo é idêntico e há 576 pixels diferentes exclusivamente na barra nativa de rolagem do Chrome; altura e posição de scroll são iguais.
- Sobre e Busca: sem overflow em 1440, 820, 390 e 320 px; menus, teclado/Escape, história, busca/reset, filtro inicial de aluguel e isolamento ao voltar à home passaram.
- Conteúdo HTML das duas páginas disponível sem JavaScript.
- Menor contraste dentre os pares avaliados: 5,24:1 no contexto claro e 7,44:1 no contexto escuro.
- `scripts/check-intro.mjs`: passou em 1440×810, 1920×1080 e 390×844, incluindo áudio, sessão, Escape, movimento reduzido, storage bloqueado e fallback sem JavaScript.
- Capturas de desktop e mobile revisadas visualmente contra a direção aprovada. O fundo claro e os headers são distintos; a foto e a composição editorial foram preservadas.

Capturas: `.qa/internal-themes/after/sobre-1440.png`, `sobre-390.png`, `imoveis-1440.png`, `imoveis-filter-320.png` e demais estados. Resultados completos em `.qa/internal-themes/after/results.json` e `.qa/intro/flow-results.json`.

Uma correção de tipagem em `PropertyCard` passou a aceitar `h2`, já solicitado pelo catálogo; o padrão `h3` e o HTML da home não mudaram. Os arquivos gerados ao executar Next não foram incluídos nas alterações de implementação. Não houve instalação de dependências, envio à planilha ou deploy.
