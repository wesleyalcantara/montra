# Ligar o Supabase (Fase 2)

Tempo estimado: 20 a 30 minutos. Só precisa de um email para criar conta no Supabase.

## Segurança das chaves (ler primeiro)

| Valor                                           | Pode ir para o código ou para o browser? | Quem o usa                                      |
| ----------------------------------------------- | ---------------------------------------- | ----------------------------------------------- |
| URL do projeto                                  | Sim                                      | A aplicação                                     |
| Chave **publishable** (`sb_publishable_...`)    | Sim (é pública por desenho)              | A aplicação                                     |
| Chave **secreta** (`sb_secret_...`, `service_role`) | **Nunca**                            | Só o servidor, mais tarde (Stripe, estatísticas) |
| **Palavra-passe da base de dados**              | **Nunca** (nem em ficheiros `.env`)      | Só a CLI ou o `psql`, escrita no terminal       |
| Token de acesso da CLI (`sbp_...`)              | **Nunca**                                | Só a CLI                                        |

Nesta fase a aplicação só precisa do URL e da chave publishable. Não cole chaves secretas nem a palavra-passe da base de dados em conversas, emails, issues ou commits.

**Se alguma delas for exposta, trate-a como comprometida e substitua-a de imediato:**

- *Chave secreta:* em **Project Settings → API Keys**, na secção das chaves secretas, crie uma nova e apague a exposta.
- *Palavra-passe da base de dados:* em **Project Settings → Database**, use **Reset database password**. Escolha a palavra-passe gerada pelo Supabase (só letras e números): símbolos como `@`, `:` ou `/` obrigam a codificar a palavra-passe dentro de URLs de ligação.

*(Os nomes exatos dos menus podem variar ligeiramente entre versões do painel.)*

## 1. Criar o projeto

1. Aceda a <https://supabase.com>, entre e clique em **New project**.
2. **Name:** `montra` (ou o nome que preferir).
3. **Database password:** gere uma palavra-passe forte e guarde-a num gestor de palavras-passe. A aplicação não a usa, mas a CLI pede-a para aplicar as migrações.
4. **Region:** escolha uma região da União Europeia perto de Portugal (por exemplo Paris, Irlanda ou Frankfurt). Os dados de clientes europeus devem ficar na UE (RGPD).
5. **Plan:** Free. Clique em **Create new project** e espere cerca de 2 minutos.

## 2. Copiar o URL e a chave publishable

No projeto, clique no botão **Connect** (barra superior). Aparecem o **Project URL** e a **Publishable key**.
Em alternativa, em **Project Settings → API Keys** copie a chave `sb_publishable_...`. O URL do projeto é
`https://<project-ref>.supabase.co`, onde `<project-ref>` é o código que aparece no endereço do painel
(`https://supabase.com/dashboard/project/<project-ref>`).

Na pasta do projeto, crie o ficheiro `.env.local` (copie `.env.example`) e preencha:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

O `.env.local` não vai para o Git (está no `.gitignore`). Reinicie `npm run dev` sempre que o alterar.

## 3. Criar as tabelas

### Opção A: SQL Editor (não instala nada; recomendada)

1. No Supabase abra **SQL Editor → New query**.
2. Abra o ficheiro `supabase/migrations/20261118120000_schema.sql`, copie **todo** o conteúdo, cole no editor e clique em **Run**. Deve aparecer "Success. No rows returned".
3. Repita, **por esta ordem**, com os outros três ficheiros de `supabase/migrations/`:
   `..120100_functions_triggers.sql`, `..120200_rls_permissions.sql` e `..120300_storage.sql`.
4. Por fim, corra `supabase/seed/config.sql` (planos, modelos e endereços reservados).

### Opção B: Supabase CLI

Use sempre `npx supabase@3` para garantir a mesma versão destes comandos (a CLI 3 mudou: `db push` aponta ao Postgres **local** por omissão e `--remote` usa o projeto ligado; na CLI 2 essa opção não existe).

```bash
npx supabase@3 login
npx supabase@3 init                          # só se ainda não existir supabase/config.jsonc (ou config.toml)
npx supabase@3 link --project-ref <project-ref>
npx supabase@3 db push --remote --dry-run    # mostra o que vai ser aplicado, sem aplicar
npx supabase@3 db push --remote              # aplica as 4 migrações
```

- A CLI pede a palavra-passe da base de dados no terminal (não aparece no ecrã). Não a guarde em ficheiros.
- O `config.sql` (planos, modelos, endereços reservados) corre-se à parte, no SQL Editor.
- A CLI liga-se pelo *pooler* do Supabase, que funciona em redes IPv4. A ligação **direta** (`db.<project-ref>.supabase.co`) só resolve por IPv6 no plano gratuito: se usar `psql` e falhar, use a string do **Session pooler** que aparece em **Connect**.

### Depois de qualquer opção

Confirme em **Table Editor**: devem existir `plans`, `templates`, `reserved_slugs`, `profiles`, `subscriptions`, `businesses`, `business_pages`, `business_services`, `business_images` e `page_analytics`, todas com **RLS enabled**. Em `plans` devem aparecer 3 linhas.

Se alterar preços, limites, modelos ou endereços reservados em `src/config`, execute `npm run db:config` e volte a correr o `config.sql` gerado.

## 4. Configurar a autenticação

### 4.1 Endereços (Authentication → URL Configuration)

- **Site URL:** `http://localhost:3000` durante o desenvolvimento. No lançamento, mude para o domínio real.
- **Redirect URLs:** acrescente `http://localhost:3000/**` (e, no lançamento, `https://o-seu-dominio/**`).

### 4.2 Modelos de email (Authentication → Emails → Templates)

A aplicação confirma contas e recupera palavras-passe com ligações do tipo `token_hash`, que funcionam mesmo que a pessoa abra o email noutro dispositivo. É **obrigatório** alterar estes dois modelos.

**Confirm sign up**, assunto: `Confirme o seu email`

```html
<h2>Confirme o seu email</h2>
<p>Obrigado por criar conta. Clique na ligação abaixo para confirmar o seu email:</p>
<p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email">Confirmar email</a></p>
<p>Se não criou esta conta, ignore esta mensagem.</p>
```

**Reset password**, assunto: `Nova palavra-passe`

```html
<h2>Nova palavra-passe</h2>
<p>Recebemos um pedido para definir uma nova palavra-passe. Clique na ligação abaixo:</p>
<p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery">Definir nova palavra-passe</a></p>
<p>Se não fez este pedido, ignore esta mensagem.</p>
```

### 4.3 Regras de registo (Authentication → Sign In / Providers → Email)

- Deixe **Confirm email** ligado.
- Defina o comprimento mínimo da palavra-passe para **8** (igual ao da aplicação). O nome do menu pode variar ligeiramente entre versões do painel.

## 5. Emails em produção (SMTP próprio)

O serviço de email incluído no Supabase é só para testes: tem um limite muito baixo de mensagens por hora e não deve ser usado com clientes reais. Antes do lançamento configure um SMTP próprio em **Authentication → Emails → SMTP Settings** com um fornecedor de email transacional (muitos têm plano gratuito; confirme os limites atuais). Sem isto, pessoas reais ficam sem receber o email de confirmação.

## 6. Verificar a configuração (automático)

Depois dos pontos 2 a 4, corra na pasta do projeto:

```bash
npm run check:supabase
```

O verificador só lê (não cria dados), usa apenas a chave publishable e nunca a imprime. Mostra `✔` (certo), `!` (aviso) e `✖` (falha) e diz o que fazer em cada caso. Confirma, entre outras coisas:

- o projeto responde e a entrada com email está ligada (e se a confirmação de email está ligada);
- os 3 planos e os 5 modelos existem e coincidem com `src/config`;
- nenhuma tabela privada é legível sem sessão e as funções internas não estão expostas;
- a função das páginas públicas e o bucket de imagens existem.

Não verifica os modelos de email nem o SMTP: esses testam-se à mão (ponto 7).

## 7. Testar à mão

1. `npm run dev` e abra <http://localhost:3000/registar>.
2. Registe-se com **o seu próprio email** (com o serviço de email de teste, convém usar o email da conta Supabase).
3. Abra a mensagem e clique na ligação: deve chegar ao `/painel` com a sessão iniciada.
4. Clique em **Sair** e volte a entrar em `/entrar`.
5. Em `/recuperar-palavra-passe`, peça uma ligação, abra-a e defina uma palavra-passe nova.
6. No Table Editor confirme que existem uma linha em `profiles` e uma em `subscriptions` (plano `free`) para o seu utilizador.

## 8. Limites do plano gratuito do Supabase (custos)

Confirme sempre os valores atuais em <https://supabase.com/pricing>.

- O plano gratuito tem limites de base de dados, armazenamento, tráfego e utilizadores ativos, e **pausa projetos sem atividade durante cerca de uma semana**.
- O plano gratuito não inclui cópias de segurança automáticas.
- Para desenvolver e testar serve. Para uma plataforma com clientes a pagar, planeie o plano Pro antes do lançamento.
- Decisões já tomadas para poupar espaço: estatísticas guardadas como contadores diários (1 linha por página e dia), imagens reduzidas no navegador antes do envio (Fase 4) e bucket limitado a JPEG, PNG e WebP.

## 9. Variáveis de ambiente

| Variável                                | Onde se obtém                                  | Obrigatória |
| --------------------------------------- | ---------------------------------------------- | ----------- |
| `NEXT_PUBLIC_SUPABASE_URL`              | Botão **Connect** ou `https://<project-ref>.supabase.co` | Sim |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`  | Botão **Connect** ou **Project Settings → API Keys** | Sim |

Na Vercel, acrescente as mesmas variáveis em **Project Settings → Environment Variables**.

## 10. Problemas frequentes

| Sintoma                                              | Causa provável                                                                  |
| ---------------------------------------------------- | ------------------------------------------------------------------------------- |
| "O serviço de contas não está disponível"            | Variáveis em falta ou servidor não reiniciado depois de editar `.env.local`.     |
| `npm run check:supabase` diz "A chave é SECRETA"     | Foi copiada a chave errada: use a publishable e substitua a secreta exposta.     |
| O registo falha com "Database error saving new user" | Migrações não executadas por ordem (falta o gatilho ou a tabela `profiles`).     |
| `permission denied for table ...`                    | Falta correr `..120200_rls_permissions.sql` ou foi corrida antes das tabelas.    |
| `psql` não liga à ligação direta                     | A ligação direta é só IPv6: use a string do Session pooler (ponto 3).            |
| O email não chega                                    | Limite do serviço de teste; configurar SMTP próprio (ponto 5). Ver o spam.        |
| "Ligação inválida ou expirada"                       | A ligação só funciona uma vez; ou os modelos de email não foram alterados (4.2). |
