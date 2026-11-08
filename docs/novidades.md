# Página Novidades

Rota: `/novidades`. A navegação compartilhada agora contém Home, Equipe, Contato e Novidades. Os acessos às seções Sobre nós e Diferenciais continuam disponíveis pelos links da própria home, mas não aparecem no menu.

## Referência e apresentação

Referência fornecida: [Newsletter — VS.Brothers](https://www.vsbrothers.pt/newsletter/). A ideia de cadastro simples por email foi adaptada à identidade Horizonte, sem copiar textos ou prometer confirmação por email inexistente.

A página usa `InternalTheme variant="light"`, header claro independente e footer com padrão claro. O conteúdo é um único bloco com imagem/carrossel à esquerda e o campo de email à direita. No celular, a imagem fica acima do formulário.

## Uma ou várias imagens

Edite `newsletterSlides` em `src/lib/newsletter.ts`.

- Um slide: imagem única, sem setas, contador ou foco adicional de carrossel.
- Vários slides: navegação por setas, gesto de rolagem e teclado, contador acessível e respeito a movimento reduzido. Não há reprodução automática.
- Nenhum slide: o formulário ocupa o bloco sem uma coluna vazia.

Cada slide contém `id`, `image` (`src`, `alt`, `width`, `height` e `position` opcional) e `caption` opcional. A imagem atual é a arte fornecida pelo usuário: `public/images/locanda-itaipava.png`, sem legenda sobreposta. O quadro usa a proporção `width / height` do slide ativo e `object-fit: contain`, sem altura fixa, para exibir a peça inteira. As dimensões precisam corresponder ao arquivo. Com vários slides, os controles ficam abaixo da imagem para não encobrir os textos da arte.

## Integração de captura

Após a aprovação da integração, o formulário passou a enviar emails diretamente ao Apps Script configurado por `NEXT_PUBLIC_LEADS_URL`. Usa origem `novidades`, UTMs preservados em sessão, honeypot, estados de envio/sucesso/erro e aviso de privacidade. Configuração, contrato e resultados de aceite estão em `docs/leads.md`.

Arquivos principais:

- `src/app/novidades/page.tsx`: página e metadados.
- `src/components/sections/newsletter-carousel.tsx`: imagem única ou carrossel.
- `src/components/forms/newsletter-form.tsx`: formulário de captura.
- `src/styles/newsletter.css`: apresentação e responsividade.

O carrossel foi revisado estaticamente. O envio de leads foi verificado por testes de contrato, build e navegador, conforme `docs/leads.md`.
