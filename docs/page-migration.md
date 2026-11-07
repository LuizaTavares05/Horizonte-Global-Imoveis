# Primeira versão: Buscar imóvel, Anunciar imóvel e Contato

## Referência atual do filtro: painel vinho em duas colunas

A última captura enviada pelo usuário substitui a referência anterior de quatro colunas. O filtro atual usa painel vinho arredondado, cabeçalho “Encontre seu lugar / Encontre o imóvel ideal”, ação “Limpar filtros”, pills Todos/Comprar/Alugar, localização ou referência, região, quartos, moeda, mínimo/máximo e botão dourado “Ver imóveis disponíveis”. Campos de 64 px e faixas de 56 px; botão principal de 62 px. A largura continua igual à grade de cards. Em telas de até 480 px, os quatro campos principais passam para uma coluna; mínimo/máximo continuam lado a lado.

Os filtros anteriores de categoria, cidade/bairro separados, vagas, suítes e áreas foram retirados desta interface e da lógica de busca. Localização pesquisa título, código, localização, cidade e bairro quando disponíveis. Pesquisa é aplicada no botão; parâmetros iniciais de finalidade, reset, faixa de valor e separação de moeda foram preservados. Não houve execução do projeto ou comparação visual em navegador; conferência somente estática.

## Filtro conforme a captura fornecida

A busca passou a seguir a captura do formulário original enviada pelo usuário: quatro colunas e três linhas no desktop, dois campos por grupo de faixa, botões 1+/2+/3+/4+ e ações Limpar/Pesquisar alinhadas ao final. Mantida a paleta do novo site; em telas menores a grade do formulário passa para duas e uma coluna. A grade de imóveis continua independente, com até quatro cards por linha.

As escolhas são editadas primeiro e aplicadas somente em Pesquisar; Limpar restaura todas. Bairro depende da cidade. Campos numéricos impedem valores negativos e faixas invertidas são rejeitadas. Um seletor compacto de moeda junto a Valor evita comparar BRL e EUR; preços de locação são mensais. A finalidade inicial vinda da URL continua aplicada.

O modelo ganhou categoria, cidade, bairro, suítes e áreas total/privativa opcionais. Os mocks foram complementados com valores **fictícios**, somente para exercitar os filtros; não são informações comerciais reais. Cidade/bairro ausentes continuam ausentes, sem inferir uma cidade portuguesa ou um bairro a partir de uma fotografia. Imóveis sem determinada área/suítes são excluídos quando aquele critério é exigido. Nenhum teste ou build foi executado para esta revisão; feita somente conferência estática.

## Integração posterior com planilha

O envio de `/anuncie` passou a usar o Apps Script fornecido pelo usuário, com mapeamento dos campos e estados de envio/sucesso/erro. Consulte `docs/cadastro-planilha.md` para o contrato e os limites. A preparação manual de mensagem descrita nas versões anteriores deixou de ser o fluxo principal do anúncio. Arquivos continuam fora do envio à planilha; o formulário de Contato continua preparando mensagem para WhatsApp. Não houve envio de teste nem execução do projeto.

## Revisão de Anunciar imóvel

Em uma consulta posterior, o HTML público de `/anuncie` foi acessado com HTTP 200, sem executar o JavaScript da página. A versão inicial proposta foi substituída por `PropertySubmissionForm`, com as seções e campos observados: finalidade/categoria; CEP, bairro, cidade, estado, logradouro, número e complemento; bloco; valores de venda/locação; descrição; fotos; anexos; nome, telefone e e-mail. Os asteriscos de obrigatoriedade seguem os rótulos visíveis do original. A abertura da página foi centralizada e o formulário passou a ocupar uma coluna central.

Os itens dos dois seletores não estavam presentes no HTML estático, e o acesso adicional para verificá-los foi recusado. Portanto, as opções de finalidade/categoria ainda são provisórias e não foram confirmadas como idênticas às originais. Não houve execução de navegador, build ou testes. Fotos e anexos são selecionados localmente; o envio real continua manual no WhatsApp, explicitado na interface. As notas abaixo descrevem a versão inicial e devem ser lidas com esta revisão.

## Referências e direção

Escopo confirmado pelo usuário: busca, anúncio e contato. Implementação local, sem publicação. Mantida a restrição anterior de não executar o projeto, build, testes ou navegador.

Referências consultadas:

- https://horizonteglobalnegocios.com.br/busca — filtros, ordenação, contagem e listagem de imóveis.
- https://horizonteglobalnegocios.com.br/contato — dados da empresa e formulário com nome, email, telefone e interesse.
- https://horizonteglobalnegocios.com.br/ — navegação, dados institucionais e endereço central usado no projeto.
- `/anuncie` não pôde ser consultada pela ferramenta web. Sua estrutura nesta versão é uma proposta de formulário de captação; não é uma reprodução verificada da página original.
- Refero remoto retornou `NO_SUBSCRIPTION`. Foram usados o sistema visual existente e o guia de formulários/acessibilidade da skill Refero como apoio.

Direção travada: manter os tokens vinho/dourado/marfim, Cormorant/Manrope, header e footer existentes; adaptar os padrões funcionais originais, sem adicionar outra linguagem visual. Sem novas imagens ou dependências.

| Decisão | Fonte | Aplicação |
| --- | --- | --- |
| Busca com filtros e ordenação | Página original `/busca` | Filtros laterais no desktop; acima dos resultados no mobile |
| Contatos e formulário lado a lado | Conteúdo do contato original + estrutura de `/sobre` no projeto | Canais à esquerda e formulário à direita |
| Tipografia e superfícies | Tokens e componentes existentes | Títulos serifados, texto de interface Manrope, bordas discretas |
| Campos de contato | Formulário original | Nome, email, telefone e interesse; mensagem opcional |
| Cadastro de imóvel | Proposta para revisão, pois origem indisponível | Contatos, finalidade, tipo, bairro/cidade e descrição |
| Envio revisado no WhatsApp | Canal já centralizado em `site.contact` | Preparar mensagem → abrir WhatsApp → visitante revisa e envia |
| Endereço consistente | `company.ts`, transcrito da homepage original | Não reintroduzir o endereço divergente encontrado em páginas antigas |

## Rotas e comportamento

- `/imoveis`: busca adaptada com finalidade, texto/referência, região, quartos, moeda, faixa de valor e ordenação por área ou preço. A referência demonstrativa está nos cards. O filtro de tipo não foi adicionado à busca porque os dados atuais não possuem esse atributo.
- `/busca`: reutiliza a página acima para manter o caminho original acessível. Canonical permanece `/imoveis`; navegação existente e URLs de detalhes foram preservadas.
- `/anuncie`: apresentação para proprietários e formulário de informações básicas. Preparar mensagem não publica o imóvel.
- `/contato`: telefone, WhatsApp, email, endereço e link externo de mapa, além do formulário.

Os filtros não misturam BRL e EUR em comparações por valor: faixa de preço e ordenação por preço exigem seleção de moeda. Finalidade recebida pela URL continua selecionada na primeira renderização. Alterações adicionais nos filtros são estado local, sem persistência ou sincronização de URL nesta versão.

O catálogo continua com cinco exemplos fictícios; não houve importação dos anúncios reais nem cópia de contagens do site original. Sem paginação artificial para cinco itens. Sem favoritos, comparação ou financiamento simulados.

## Formulários

Os formulários usam validação nativa, labels, autocomplete e limites de comprimento. Não há endpoint de email, CRM ou armazenamento. Os dados ficam no estado da página e entram na URL do WhatsApp somente quando a mensagem é preparada. Abrir o WhatsApp e enviar são ações explícitas do visitante; não é exibido sucesso de envio.

O botão depende da hidratação. Sem JavaScript, o link direto de WhatsApp continua disponível. `method="post"` impede que uma submissão nativa acidental exponha os campos na query string da página. Alterar um campo invalida a mensagem preparada anteriormente.

## Validação e pendências

Feita somente inspeção estática: imports, rotas, referências, nomes de campos e diff. Não executados TypeScript, build, testes, navegador ou validação visual. Responsividade e fluxos precisam de conferência em runtime quando autorizada.

Pendências para a próxima versão: confirmar a estrutura original de `/anuncie`, revisar textos, confirmar endereço comercial, conectar envio autorizado se desejado e integrar inventário real. O `noindex` de revisão foi mantido. Links de favoritos/comparar/privacidade do rodapé permanecem apontando ao site original e não fazem parte destas três páginas.
