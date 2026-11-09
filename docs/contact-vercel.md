# Contato na Vercel

A API aceita o domínio definido em `src/lib/site.ts`, além dos endereços locais.
Outros domínios, incluindo URLs de preview, retornam 403. O bloqueio anterior
que retornava 503 fora de localhost foi removido.

Configure `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER`, `SMTP_PASS`
(senha de app do Google) e `CONTACT_TO_EMAIL` em Settings → Environment Variables,
no ambiente Production da Vercel. Publique um novo deploy após configurar.
Não use prefixo `NEXT_PUBLIC_` nem compartilhe os valores nos logs.

503 com log `failed` indica falha de configuração ou SMTP. O campo `errorType`
distingue `configuration`, `EAUTH`, `ETIMEDOUT` e outras categorias sem expor credenciais.

Rate limiting e deduplicação continuam em memória por instância; não são globais
entre instâncias serverless. Esta orientação substitui a restrição local documentada anteriormente.
