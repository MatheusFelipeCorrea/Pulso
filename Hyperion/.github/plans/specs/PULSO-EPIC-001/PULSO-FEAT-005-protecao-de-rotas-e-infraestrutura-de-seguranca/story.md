# Proteção de rotas e infraestrutura de segurança

- **Card:** PULSO-FEAT-005 · **Épico:** PULSO-EPIC-001 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RN-140 · RNF-002 · RNF-004

## User Story
Como usuário do Pulso, quero que meus dados só sejam acessíveis com sessão válida e que a API resista a abuso, para manter minhas finanças seguras.

## Critérios de Aceite (alto nível)
- [x] `authMiddleware` valida o access JWT (cookie `pulso_access` ou `Authorization: Bearer`) e injeta `req.user = { id, email, nome }` sem consultar o banco.
- [x] Sem token válido: `401` "Token não fornecido ou inválido." / "Token expirado." / "Token inválido.".
- [x] 9 limitadores independentes (5 req/min/IP) nas rotas sensíveis de auth, com mensagem padronizada.
- [x] `ProtectedRoute` redireciona não autenticados para `/login`; `GuestRoute` redireciona autenticados em `/login` e `/register`; ambos aguardam `sessionChecked`.
- [x] Job remove contas `provedorAuth=EMAIL`, `verificado=false`, `criadoEm` > 30 dias, disparado diariamente por `GET /api/cron/daily` (protegido por `CRON_SECRET`).
- [x] Testes unitários de auth na API e no web (services, controller, middlewares, schemas, slice, interceptor).
- [ ] Redirect do `GuestRoute` para `/transactions`: o código usa `/dashboard`.
- [ ] Job agendado também no cron local (`server.js`): só roda via `/api/cron/daily`.

## Fora de Escopo
- Autorização por recurso (dono do dado) em cada módulo financeiro.
- Suíte E2E dedicada a autenticação (opcional na PULSO-TASK-012; não existe).
