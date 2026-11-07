# Integração do cadastro de imóvel com a planilha

O formulário de `/anuncie` usa `cadastroFromForm` e `enviarCadastro`, em `src/lib/enviar-cadastro.ts`. O navegador envia para `/api/cadastro`; o Route Handler em `src/app/api/cadastro/route.ts` encaminha uma vez ao Google. O destino é a URL mais recente de Apps Script fornecida pelo usuário, com identificador iniciado por `AKfycbwDFMsqoTHCSrzD`.

Contrato adotado do arquivo `enviar-cadastro.js`: POST com texto JSON do servidor ao Google; resposta JSON `{ ok: true, id }` ou `{ ok: false, erro, campos }`. O navegador usa JSON com a rota do próprio site. Não foi usado `no-cors`, pois ele impediria a confirmação da resposta. O transporte servidor→Google elimina a dependência de CORS no navegador, mas não corrige permissões ou erros no código do Apps Script.

O projeto precisa ser servido com runtime Next.js para executar a rota; hospedagem somente estática não atende essa integração. O destino Google é fixo, não recebido do cliente. A rota confere a origem quando presente, limita o corpo, aceita apenas os campos de texto do contrato e não registra dados pessoais ou o corpo da resposta do Google. O honeypot é validado antes de encaminhar. Sem retry automático.

## Diagnóstico do erro relatado

O usuário informou que o cadastro não apareceu na planilha. O catch anterior agrupava bloqueio do navegador, rede, erro HTTP, timeout e resposta inválida; essa mensagem não permite concluir qual deles ocorreu. Não houve reprodução do envio para determinar a causa original.

O tratamento atual distingue:

| Referência | Situação observada pela rota |
| --- | --- |
| `GOOGLE_ACCESS_DENIED` | HTTP 401/403 ou redirecionamento final para login Google |
| `GOOGLE_HTTP_ERROR` | Outra resposta HTTP sem sucesso; status Google disponível no JSON da rota |
| `GOOGLE_INVALID_JSON` | Resposta não pôde ser interpretada como JSON; pode ser HTML de erro ou autorização |
| `GOOGLE_INVALID_RESPONSE` | JSON não tem `ok` booleano conforme o contrato |
| `GOOGLE_REJECTED` | Serviço retornou `ok: false`; mantém mensagem e lista de campos |
| `GOOGLE_TIMEOUT` | Tempo limite de 35 segundos na comunicação do servidor com Google |
| `GOOGLE_NETWORK_ERROR` | Falha na comunicação do servidor com Google |

As referências são mostradas com a mensagem do formulário; não significam, por si só, que a linha não foi gravada. Em falhas de confirmação, consultar a planilha antes de reenviar. O cliente mantém seu timeout de 45 segundos, maior que o do encaminhamento.

Na implantação do Apps Script, conferir acesso para visitantes anônimos, execução com uma conta autorizada a editar a planilha e a versão publicada que contém `doPost`. Sem acesso ao código Google, a associação à aba/planilha e as permissões não foram verificadas.

Fontes oficiais consultadas: [Route Handlers do Next.js](https://nextjs.org/docs/app/getting-started/route-handlers), [Web apps do Apps Script](https://developers.google.com/apps-script/guides/web) e [redirecionamentos do ContentService](https://developers.google.com/apps-script/guides/content#redirects).

## Conversão de nomes

| Campo existente no formulário | Chave enviada |
| --- | --- |
| `Bloco` | `bloco` |
| `endereco` | `logradouro` |
| `uf` | `estado` |
| `ValorVenda` | `valorVenda` |
| `ValorLocacao` | `valorLocacao` |
| `fone` | `telefone` |

`finalidade`, `categoria`, `cep`, `numero`, `complemento`, `bairro`, `cidade`, `descricao`, `nome` e `email` mantêm o nome. `website` é o campo honeypot previsto no modelo. A proteção efetiva contra bots exige validação desse campo pelo Apps Script.

Os valores monetários seguem como texto, conforme o modelo: nenhuma conversão numérica foi presumida sem acesso ao código do servidor. Fotos e anexos não integram o JSON e não são enviados; o modelo não define contrato de upload. A interface informa isso e oferece envio manual pelo WhatsApp após o cadastro.

## Estados do formulário

- Validação nativa antes do envio.
- Bloqueio de envio concorrente por referência, além do botão e campos desabilitados durante a solicitação.
- Sucesso somente quando a resposta contém `ok: true`; protocolo exibido quando retornado.
- Após sucesso, campos permanecem bloqueados, inclusive para evitar envio repetido. “Novo cadastro” limpa o formulário e os arquivos selecionados.
- Rejeição do serviço mostra erro e, se retornados em uma lista, os campos indicados; os dados são preservados.
- Erro HTTP, resposta inválida, CORS, rede ou timeout de 45 segundos informa que não foi possível confirmar o cadastro. Não há retry automático: abortar ou perder a resposta não garante que o servidor deixou de gravar.
- Sem JavaScript, o link de WhatsApp permanece disponível.

## Verificação

Somente revisão estática de referências, mapeamento e diff. Não executados projeto, build, testes ou POSTs. A gravação real na planilha, validações do servidor, opções aceitas e leitura da resposta pelo navegador ainda não foram verificadas. A integração do formulário de Contato permanece independente.
