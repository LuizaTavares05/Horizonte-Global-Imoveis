# Contato local com SMTP do Gmail

O formulário envia automaticamente por SMTP para o destinatário configurado no servidor. O modo de simulação foi removido. A API continua restrita ao teste local; a homepage e o layout do formulário foram preservados.

## Configurar

No arquivo `.env.local`, preencher:

```dotenv
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=SEU_GMAIL
SMTP_PASS=SUA_SENHA_DE_APP
CONTACT_TO_EMAIL=tavaresluiza2005@gmail.com
```

O destinatário acima foi aprovado pela proprietária. `SMTP_USER` é o Gmail usado para enviar; pode ser o mesmo destinatário. Use a senha de app gerada no Google, não a senha normal da conta. O adaptador remove os espaços de apresentação da senha de app. Não compartilhar a senha pelo chat nem usar prefixo `NEXT_PUBLIC_`. `.env.local` é ignorado pelo Git. As demais variáveis foram preservadas; campos SMTP já preenchidos não foram expostos.

O envio real depende de usuário e senha configurados. Não há sucesso artificial nem fallback de simulação quando faltam credenciais: a API retorna 503 e preserva os dados no formulário.

Reiniciar o servidor após alterar o ambiente:

```powershell
npm.cmd run dev -- --hostname 127.0.0.1
```

Abrir `http://127.0.0.1:3000/contato` e clicar em **Enviar mensagem** para realizar seu teste real. O botão de WhatsApp continua independente.

## Envio

- `/api/contact` usa runtime Node.js e Nodemailer, exclusivamente no servidor.
- Gmail SMTP com TLS na porta 465; a porta 587 também é aceita, com STARTTLS obrigatório. Certificados são verificados.
- Remetente: endereço autenticado em `SMTP_USER`. Destinatário: apenas `CONTACT_TO_EMAIL`, nunca recebido do formulário. O email do visitante é Reply-To quando informado.
- Template HTML vinho/dourado/marfim e versão texto simples, com dados escapados e horário de recebimento em São Paulo.
- Cabeçalho e assinatura do email não dependem de imagens externas.
- HTTP 202 significa que o SMTP aceitou o envio, não comprova entrega na caixa de entrada. Conferir recebimento e spam manualmente no teste real.
- Não há inscrição automática em marketing, gravação em banco ou envio de contatos à newsletter. A mensagem passa pelo Gmail e fica sujeita às configurações de retenção da conta.

## Validação e proteção

Nome, email, telefone e interesse são obrigatórios. Email e telefone são validados antes do envio. Limites: nome 120, email 200, telefone 30 e mensagem 2.000 caracteres. Seis interesses existentes preservados. Honeypot, corpo máximo de 16 KiB, limite de leitura de dez segundos e cinco tentativas por dez minutos no processo local.

Cliente bloqueia duplicações e reutiliza UUID para o retry do mesmo payload. O servidor reaproveita solicitações simultâneas e aceitas durante dez minutos. Em falha conhecida anterior à aceitação, permite retry. Em resultado incerto, como desconexão durante transmissão, mantém a falha para a mesma chave durante esse período para evitar duplicação imediata. Não existe garantia de exatamente um envio em SMTP após reinício do processo ou expiração; confira a caixa antes de repetir nesses casos.

O formulário limpa campos somente após confirmação do servidor. Erros preservam os dados. Logs técnicos têm identificador, horário, status e Message-ID, sem corpo, email ou telefone do visitante. Debug e logger SMTP desativados.

Continuam valendo verificações de Host local e Origin correspondente. Execute o servidor com bind em `127.0.0.1`: cabeçalhos de Host/Origin não substituem isolamento de rede. Antes de publicar, revisar proteção por origem definitiva e rate limiting adequado à hospedagem. Não houve deploy.

## Testes sem emails reais

```powershell
npm.cmd run check:contact
npm.cmd run build
```

`check:contact` usa Node 22.13+ ou 24, como os testes de leads existentes. Injeta um transporte falso: não conecta ao Gmail, mesmo se houver senha configurada. Verifica validação, spam, tamanho, origem, rate limiting, concorrência, falha, retry, resultado incerto, TLS, remetente/destinatário/Reply-To e ausência de dados pessoais nos logs. O preview HTML em `.qa/contact/email-preview.html` contém somente dados fictícios.

O teste de navegador também intercepta todas as solicitações de contato, sem atingir a API SMTP:

```powershell
$env:QA_BASE_URL='http://127.0.0.1:3000'
node scripts/check-intro.mjs
```

Verifica tamanhos 1440, 390 e 320 px, validação e foco, bloqueio durante envio, confirmação, limpeza e preservação em falha. Não abre WhatsApp nem envia newsletter. Capturas ficam em `.qa/intro/`, ignoradas pelo Git. Não remover a interceptação para executar testes automatizados.

## Pendências de homologação

Preencher `SMTP_USER` e `SMTP_PASS` no ambiente local e fazer um envio manual para o destinatário aprovado. Nenhum email real foi enviado durante a implementação. Confirmar aparência no Gmail/Outlook e recebimento efetivo; aceitação SMTP não substitui essa verificação.

Fontes: [Nodemailer SMTP](https://nodemailer.com/smtp), [Senhas de app do Google](https://support.google.com/mail/answer/185833?hl=pt-BR).

## Verificação da implementação

- Build de produção e TypeScript aprovados.
- 23 verificações de contato aprovadas com transporte SMTP falso, sem rede externa.
- Chrome em 1440, 390 e 320 px: validação e foco, botão bloqueado, sucesso, limpeza e preservação de dados após falha aprovados. Requisições de contato interceptadas antes da API, sem envio real.
- Captura mobile revisada; sem overflow. Os testes existentes da intro também passaram.
- `CONTACT_TO_EMAIL` configurado no ambiente local; `SMTP_USER` e `SMTP_PASS` ainda aguardam preenchimento. Nenhuma senha foi exibida, nenhum email real foi enviado e nenhum deploy foi executado.
