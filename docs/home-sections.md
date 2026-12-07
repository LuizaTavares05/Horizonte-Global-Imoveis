# Home — Lançamentos, empreendimentos e WhatsApp

Ordem da home: Hero → Lançamentos (`LaunchShowcase`) → Empreendimentos e regiões (`DevelopmentsShowcase`) → O nosso jeito de ser (`BrandCarousel`) → Quem nós somos → CTA → footer.

## Lançamentos — Alverde by Locanda

- Vitrine horizontal com 6 painéis: Apresentação, Em números, Lazer e bem-estar, Mall, Tipologias e Localização. Mesmo padrão de carrossel de "O nosso jeito de ser" (encaixe, setas, teclado, contador), compartilhado pelo hook `src/hooks/use-snap-track.ts`.
- Componente: `src/components/sections/launch-showcase.tsx`. Dados (imagens, números, tipologias, lugares próximos, link do mapa): `src/lib/launches.ts`. Textos: `messages/*.json` → `launches` (3 idiomas). Estilos: `src/styles/home-sections.css`.
- Imagens oficiais em `public/images/alverde/`. Os textos foram reescritos com a voz da Horizonte a partir dos dados do empreendimento. Preço, condições e entrega não aparecem ("sob consulta").
- Os botões abrem o WhatsApp da Horizonte com uma mensagem pronta sobre o Alverde.
- Celular: os painéis viram cards deslizáveis (92% da largura), sem setas laterais, para não cobrir o texto.
- Para trocar de lançamento: substituir o objeto em `launches.ts`, as imagens e o bloco `launches` dos JSONs.

## Empreendimentos e regiões (cinco cards)

- Componente: `src/components/sections/developments-showcase.tsx`; dados: `src/lib/developments.ts`; ícones: `src/components/ui/development-icon.tsx`; textos: `messages/*.json` → `developments`.
- Desktop: 5 cards lado a lado (foto à esquerda, ícone/nome/descrição à direita). Até 1200 px: 3 + 2 centralizados. Até 900 px: 2 colunas. Até 700 px: 1 coluna, mantendo foto à esquerda. Sem carrossel.
- Fotos pendentes: não há fotografias oficiais de Granja Brasil, Wall Suites, Borgo del Vino, Quinta do Lago e Vale do Barão no projeto. Os cards mostram "Fotografia em breve". Ao receber, salvar em `public/images/empreendimentos/<id>.webp` e preencher `image` em `developments.ts`.

## Botão flutuante do WhatsApp

- `src/components/ui/whatsapp-float.tsx`, incluído em `src/app/[locale]/layout.tsx` (todas as páginas).
- Número: `site.contact` em `src/lib/site.ts` (mesmo canal oficial do header, footer e contato).
- Na home, fica acima do controle de som ambiente. O footer reserva espaço para que a última linha não fique coberta.
