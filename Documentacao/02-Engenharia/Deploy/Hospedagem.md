# Hospedagem Pulso — Arquitetura $0 Isolada (`PROD` vs `DEV` Lab)

Arquitetura gratuita com isolamento completo entre **Produção (`main`)** e **Lab de Testes (`dev`)**:

| Camada | Provedor ($0) | Produção (`main`) | Lab de Homologação (`dev`) |
|---|---|---|---|
| **Frontend (React/Vite)** | **Vercel (Hobby)** | Deploy da `main` (`Production`) | Deploy da branch `dev` (`Preview` fixo de `dev`) |
| **API + Jobs + WebSocket** | **Render (Free Web Service)** | `pulso-api-prod` (branch `main`) | `pulso-api-dev` (branch `dev` — hiberna após 15 min ocioso) |
| **Banco PostgreSQL** | **Neon (Free + Branching)** | Branch `main` no Neon | Branch `dev` isolada no Neon (com seed de testes) |
| **Filas (RabbitMQ)** | **CloudAMQP (Little Lemur)** | Instância/vhost `prod` (`AMQP_QUEUE_PREFIX=prod`) | Instância/vhost `dev` (`AMQP_QUEUE_PREFIX=dev`) |

> **Cota de 750 horas/mês do Render Free:** `pulso-api-dev` deve permanecer sem ping externo para hibernar automaticamente quando ninguém estiver testando, deixando toda a margem mensal livre para `pulso-api-prod`.

## Links Oficiais dos Ambientes

| Ambiente | Frontend (Vercel) | API (Render) | Health check | Painel |
|---|---|---|---|---|
| **PROD** (`main`) | https://pulso-three-kohl.vercel.app | https://pulso-api-prod.onrender.com | https://pulso-api-prod.onrender.com/api/health | [Render](https://dashboard.render.com/web/srv-dcl89q5bedkc73969gig) |
| **DEV Lab** (`dev`) | https://pulso-lab-dev.vercel.app | https://pulso-api-dev.onrender.com | https://pulso-api-dev.onrender.com/api/health | [Render](https://dashboard.render.com/web/srv-dcl89q29lscs73bm8ptg) |

- Vercel (projeto `pulso`): https://vercel.com/matheusfelipecorreas-projects/pulso
- O domínio `pulso-lab-dev.vercel.app` fica fixo na branch `dev`; deploys de preview das demais branches ficam protegidos por SSO da Vercel.
- `pulso-api-dev` hiberna após 15 min sem tráfego: a primeira requisição leva ~30-60 s (cold start).
- Postman: ambientes **DEV** e **PROD** + coleção *Pulso API — Smoke & Contract* (health e guardas 401).
- Segredos (JWT, banco, Google, AMQP) ficam apenas nos painéis Render/Vercel, nunca no repositório.

## Clientes OAuth do Google (projeto `pulso-494118`)

Os **Client IDs não são secretos**; os **secrets** ficam só no Render e no `.env` local (nunca no git).

| Cliente | Tipo | Client ID | Onde é usado |
|---|---|---|---|
| Pulso Local | Web | `758052952163-d7vdqnh51ibpc9a9g94mq8mlkbs89r9p.apps.googleusercontent.com` | `Codigo/Pulso/api/.env` |
| Pulso Dev | Web | `758052952163-f42modhokbaor7fct4qjp8qm6cu0chjr.apps.googleusercontent.com` | Render `pulso-api-dev` |
| Pulso Prod | Web | `758052952163-b3s4oklep0rq764ptlsfb9c81o2sefqa.apps.googleusercontent.com` | Render `pulso-api-prod` |
| Pulso Android Dev (`br.com.pulso.app.dev`) | Android | `758052952163-r0l0qf1um0ifdr4pmmg5b320s29qo2sn.apps.googleusercontent.com` | App mobile (futuro) |
| Pulso Android Prod (`br.com.pulso.app`) | Android | `758052952163-i9i2vkbm12ogms5hrv8t92igmvces8n4.apps.googleusercontent.com` | App mobile (futuro) |
| Pulso iOS Dev (`br.com.pulso.app.dev`) | iOS | `758052952163-f9agc6j0csekijse0sl4h3q0tvddp7e6.apps.googleusercontent.com` | App mobile (futuro) |
| Pulso iOS Prod (`br.com.pulso.app`) | iOS | `758052952163-npp01ki3of5dh4sqbsttaqpmvgdko9ek.apps.googleusercontent.com` | App mobile (futuro) |

- Clientes mobile não têm secret nem redirect URI: o app obtém um ID token do Google e a API o valida (RF-202/RF-204).
- Android Dev usa o SHA-1 do keystore de debug; Android Prod usa o SHA-1 do keystore de upload (guardado fora do repositório, com backup obrigatório).

## Migrations Automáticas (Neon)

Cada serviço do Render inicia com `npx prisma migrate deploy && npm start` ([`render.yaml`](../../../render.yaml)):

| Merge em | Deploy | Migrations aplicadas em |
|---|---|---|
| `dev` | `pulso-api-dev` | Neon branch `dev` |
| `main` | `pulso-api-prod` | Neon branch `production` |

- `migrate deploy` só aplica migrations versionadas em `prisma/migrations`, em ordem, sem resetar nem apagar dados. Se falhar, a API não sobe e o Render mantém a versão anterior.
- Criar migrations apenas com `npx prisma migrate dev` apontando para banco **local** ou **dev**, e commitar a pasta gerada. Nunca rodar `migrate dev` ou `db push` contra produção.
- O `.env` local possui blocos comentados para **local**, **dev** (ativo) e **prod**.

## Distribuição do App Mobile (APK)

Enquanto o app não for publicado nas lojas, o APK assinado é distribuído por download direto na homepage (RF-203). iOS exige conta Apple Developer / TestFlight (decisão futura).

---

## 1. Banco de Dados — Neon (Branching `main` e `dev`)

1. No painel do [Neon](https://console.neon.tech/), mantenha a branch **`main`** exclusivamente para Produção.
2. Em **Branches → Create Branch**, crie a branch **`dev`** a partir de `main` (copia o schema e histórico de migrations instantaneamente sem afetar os dados de produção).
3. Copie o par de strings de cada branch:
   - `DATABASE_URL` (**Pooled connection**, host com `-pooler`)
   - `DIRECT_URL` (**Direct connection**, usada no `prisma migrate deploy`)

---

## 2. Mensageria — CloudAMQP (RabbitMQ Gratuito)

1. Acesse [cloudamqp.com](https://www.cloudamqp.com/) e crie instâncias gratuitas no plano **Little Lemur** (`pulso-prod` e `pulso-dev`) na região `us-east-1` ou `sa-east-1`.
2. Copie a URL `AMQP URL` (`amqps://...`) para a variável `AMQP_URL` do respectivo serviço no Render.
3. **Resiliência:** caso `AMQP_URL` ainda não esteja preenchida ou o broker oscile, a API opera normalmente executando os jobs localmente em fallback (`publishOrRun`).

### Topologia e comportamento

| Item | Detalhe |
| :--- | :--- |
| **Exchange** | `pulso.jobs` (topic, durável) |
| **Filas de jobs (11)** | `<prefixo>.budget-alert`, `debt-alert`, `debt-cleanup`, `expense-split-cleanup`, `recurring-transactions`, `reminder-alert`, `reminder-recurrence`, `token-cleanup`, `unverified-cleanup`, `notification-cleanup`, `chat-cleanup` |
| **Filas de eventos (4)** | `<prefixo>.event.notification`, `event.email`, `event.calendar-sync`, `event.ai-insights` (stub até a Fase 4) |
| **Dead letter** | `<prefixo>.dlq` — recebe mensagens inválidas ou que falharam 3 retentativas (header `x-retries`) |
| **Agendamento** | `node-cron` apenas **publica**; os consumidores (prefetch 5) executam. Catálogo em `src/jobs/registry.js` |
| **Idempotência** | Deduplicação por `messageId` + verificações de duplicidade nos próprios jobs |
| **Reconexão** | Backoff exponencial (1 s → 60 s); enquanto isso, tudo roda localmente |

O prefixo (`AMQP_QUEUE_PREFIX`) isola `prod`, `dev` e `local` mesmo que compartilhem um vhost.

### Tempo real (Socket.IO)

- Servidor no mesmo `http.Server` da API, no path **`/api/socket.io`** (o cookie `pulso_access` tem `path: '/api'`).
- Handshake autenticado pelo cookie de acesso, por `auth.token` (app mobile) ou `Authorization: Bearer`.
- Salas: `user:{id}` (automática) e `group:{id}` (via `chat:join`, só para membros).
- Eventos: `notification:new`, `notification:read` (lido em outra aba ou aparelho), `chat:message`, `chat:typing`, `group:updated`.
- No front, `VITE_WS_URL` é opcional: sem ela a origem é derivada de `VITE_API_URL`. O polling antigo só roda enquanto o socket estiver desconectado.

### Health

`GET /api/health` nunca falha por causa do broker; apenas informa:

```json
{ "status": "ok", "broker": "up | down | connecting | disabled", "websocket": { "status": "up", "conexoes": 3 } }
```

---

## 3. API — Render (`pulso-api-prod` e `pulso-api-dev`)

O arquivo [`render.yaml`](../../../render.yaml) na raiz declara os dois Web Services (`rootDir: Codigo/Pulso/api`, bind em `0.0.0.0:$PORT`, healthcheck `/api/health`).

### Variáveis obrigatórias em cada serviço Render

| Variável | `pulso-api-prod` (`main`) | `pulso-api-dev` (`dev`) |
|---|---|---|
| `NODE_ENV` | `production` | `development` |
| `AMQP_QUEUE_PREFIX` | `prod` | `dev` |
| `DATABASE_URL` | Neon `main` (pooler) | Neon `dev` (pooler) |
| `DIRECT_URL` | Neon `main` (direct) | Neon `dev` (direct) |
| `AMQP_URL` | CloudAMQP `prod` *(opcional no boot inicial)* | CloudAMQP `dev` *(opcional no boot inicial)* |
| `JWT_SECRET` / `JWT_REFRESH_SECRET` | Segredos exclusivos de Prod | Segredos exclusivos de Dev |
| `FRONTEND_URL` | `https://pulso-three-kohl.vercel.app` | `https://pulso-lab-dev.vercel.app` |
| `CORS_ORIGIN` | URL Prod da Vercel | `https://pulso-lab-dev.vercel.app,https://pulso-*-matheusfelipecorreas-projects.vercel.app` |
| `API_PUBLIC_URL` | URL pública do `pulso-api-prod` | URL pública do `pulso-api-dev` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Cliente OAuth Google Cloud | Cliente OAuth Google Cloud |
| `GOOGLE_CALLBACK_URL` | `<API_PUBLIC_URL>/api/auth/google/callback` | `<API_PUBLIC_URL>/api/auth/google/callback` |
| `GOOGLE_CALENDAR_CALLBACK_URL` | `<API_PUBLIC_URL>/api/calendario/google/callback` | `<API_PUBLIC_URL>/api/calendario/google/callback` |
| `GOOGLE_TOKENS_ENCRYPTION_KEY` | Hex 32 bytes (`openssl rand -hex 32`) | Hex 32 bytes (`openssl rand -hex 32`) |

---

## 4. Frontend — Vercel (`vercel.json` Front-only)

O [`vercel.json`](../../../vercel.json) compila exclusivamente `Codigo/Pulso/web`. Configure as variáveis no painel da Vercel separando **Production (`main`)** de **Preview (`dev`)**:

| Variável | Escopo `Production` (`main`) | Escopo `Preview` (branch `dev`) |
|---|---|---|
| `VITE_API_URL` | `https://pulso-api-prod.onrender.com/api` | `https://pulso-api-dev.onrender.com/api` |
| `VITE_WS_URL` | `https://pulso-api-prod.onrender.com` | `https://pulso-api-dev.onrender.com` |
| `VITE_GOOGLE_CLIENT_ID` | Seu `GOOGLE_CLIENT_ID` | Seu `GOOGLE_CLIENT_ID` |

---

## 5. Google Cloud Console (OAuth Redirects)

Adicione em **Origens JavaScript autorizadas** os domínios da Vercel (`prod` e `git-dev`) e em **URIs de redirecionamento autorizados** os callbacks `/api/auth/google/callback` e `/api/calendario/google/callback` dos dois serviços do Render (`prod` e `dev`).
