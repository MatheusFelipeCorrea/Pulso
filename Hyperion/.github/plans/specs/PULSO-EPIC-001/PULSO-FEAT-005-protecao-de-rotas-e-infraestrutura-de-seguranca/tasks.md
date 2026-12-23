# Tasks — Proteção de rotas e infraestrutura de segurança

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-010 | Backend — middleware, rate limit e job de limpeza | `authMiddleware` (cookie ou Bearer → `req.user` a partir das claims), 9 limitadores `express-rate-limit` independentes (5/min/IP), job `runUnverifiedAccountCleanup` (30 dias) disparado por `/api/cron/daily`; `/auth` montado em `routes/index.js`. | API | `Codigo/Pulso/api/src/middlewares/authMiddleware.js`, `Codigo/Pulso/api/src/middlewares/authRateLimit.js`, `Codigo/Pulso/api/src/jobs/unverifiedAccountCleanupJob.js`, `Codigo/Pulso/api/src/jobs/registry.js`, `Codigo/Pulso/api/src/controllers/cronController.js`, `Codigo/Pulso/api/src/routes/index.js` |
| PULSO-TASK-011 | Frontend — guardas de rota autenticada | `ProtectedRoute` e `GuestRoute` (aguardam `sessionChecked`), `AuthBootstrap` envolvendo a árvore em `App.jsx` e `GUEST_PATH_PREFIXES` no interceptor para evitar redirect em telas públicas. | Web | `Codigo/Pulso/web/src/components/routing/ProtectedRoute.jsx`, `Codigo/Pulso/web/src/components/routing/AuthBootstrap.jsx`, `Codigo/Pulso/web/src/App.jsx`, `Codigo/Pulso/web/src/config/appRoutes.js`, `Codigo/Pulso/web/src/services/api.js` |
| PULSO-TASK-012 | QA — testes unitários de autenticação | Suites Jest/Vitest para service, controller, middlewares, rate limit, tokens e job na API; schemas, authService, authSlice e interceptor no web; script manual de smoke. | Testes | `Codigo/Pulso/api/tests/unit/authService.test.js`, `Codigo/Pulso/api/tests/unit/controllers/authController.test.js`, `Codigo/Pulso/api/tests/unit/middlewares/authMiddleware.test.js`, `Codigo/Pulso/api/tests/unit/middlewares/authRateLimit.test.js`, `Codigo/Pulso/api/tests/helpers/authMocks.js`, `Codigo/Pulso/web/tests/unit/services/authService.test.js`, `Codigo/Pulso/web/tests/unit/schemas/authSchemas.test.js`, `Codigo/Pulso/web/tests/unit/store/slices/authSlice.test.js`, `Codigo/Pulso/api/scripts/validate-auth-flow.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/middlewares/authMiddleware.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/middlewares/authMiddleware.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/middlewares/authMiddleware.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/middlewares/authRateLimit.test.js` | ⚠️ parcial (só configuração, `429` não exercitado) |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/jobs/unverifiedAccountCleanupJob.test.js` | ✅ coberto |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/middlewares/cronAuthMiddleware.test.js` | ✅ coberto |

## Divergências entre card e código
- ~~O card manda o `GuestRoute` redirecionar para `/transactions`; o código usa `DEFAULT_AUTHENTICATED_ROUTE` = `/dashboard`.~~ ✅ Corrigido em PULSO-TASK-230.
- ~~A PULSO-TASK-010 pede invocar o job também pelo cron local em `server.js`; em `jobs/registry.js` o `unverified-cleanup` tem `schedule: null` e só roda via `GET /api/cron/daily`.~~ ✅ Corrigido em PULSO-TASK-230 (card alinhado ao código).
- ~~A PULSO-TASK-012 cita `unit/store/authSlice.test.js`; o arquivo real fica em `Codigo/Pulso/web/tests/unit/store/slices/authSlice.test.js`.~~ ✅ Corrigido em PULSO-TASK-230.
- ~~A PULSO-TASK-012 lista `unit/utils/googleOAuth.test.js` como teste de auth, mas ele cobre o cliente OAuth do Google Calendar, não o login.~~ ✅ Corrigido em PULSO-TASK-230.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-170 (SEC-05) — Validar o tipo do JWT e revalidar a sessão do socket — ✅ corrigido: `signAccessToken` inclui `type: 'access'` e `authMiddleware` rejeita qualquer JWT cujo `type` não seja `'access'`.
- PULSO-TASK-230 (TST-05) — Atualizar cards desatualizados — ✅ corrigido: PULSO-FEAT-005 e PULSO-TASK-011 citam o redirect do `GuestRoute` para `/dashboard`; PULSO-TASK-010 descreve o disparo só por `/api/cron/daily`; PULSO-TASK-012 corrige o caminho de `authSlice.test.js` e o escopo de `googleOAuth.test.js`.
