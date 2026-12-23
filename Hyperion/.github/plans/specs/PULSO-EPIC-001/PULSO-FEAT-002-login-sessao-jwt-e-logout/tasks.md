# Tasks — Login, sessão JWT e logout

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-004 | Backend — login, refresh, logout e cookies httpOnly | `loginUser` (email ou nome), `refreshAccessToken` com rotação single-use e anti-replay, `logoutUser`, `GET /me`; cookies `pulso_access`/`pulso_refresh` (httpOnly, `Secure`+`SameSite=none`+`partitioned` em nuvem, `lax` em dev, `path=/api`); model `TokenRenovacao`. | API / Banco | `Codigo/Pulso/api/src/services/authService.js`, `Codigo/Pulso/api/src/controllers/authController.js`, `Codigo/Pulso/api/src/utils/authCookies.js`, `Codigo/Pulso/api/src/utils/tokenUtils.js`, `Codigo/Pulso/api/src/repositories/authRepository.js`, `Codigo/Pulso/api/prisma/schema.prisma` |
| PULSO-TASK-005 | Frontend — login e gestão de sessão | Tela de login com "Lembrar-me", reenvio de verificação em `403` e botão Google; `AuthBootstrap` (`getMe`), `authSlice` e axios com `withCredentials` e mutex de refresh. | Web | `Codigo/Pulso/web/src/pages/Login.jsx`, `Codigo/Pulso/web/src/components/routing/AuthBootstrap.jsx`, `Codigo/Pulso/web/src/store/slices/authSlice.js`, `Codigo/Pulso/web/src/services/api.js`, `Codigo/Pulso/web/src/services/authService.js`, `Codigo/Pulso/web/src/config/defaultAuthenticatedRoute.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/authService.test.js`, `Codigo/Pulso/api/tests/unit/controllers/authController.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/tokenUtils.test.js` | ⚠️ parcial (login por nome sem teste) |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/authService.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/authService.test.js` | ✅ coberto (CTA do web sem teste) |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/authService.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/authService.test.js`, `Codigo/Pulso/api/tests/unit/controllers/authController.test.js` | ✅ coberto |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/authService.test.js`, `Codigo/Pulso/api/tests/unit/controllers/authController.test.js` | ✅ coberto |
| Scenario 8 | `Codigo/Pulso/web/tests/unit/services/api.test.js` | ⚠️ parcial (`AuthBootstrap` sem teste) |

## Divergências entre card e código
- ~~O card e a task pedem redirect pós-login para `/transactions`; `DEFAULT_AUTHENTICATED_ROUTE` é `/dashboard`.~~ ✅ Corrigido em PULSO-TASK-230.
- ~~O `403` de email não verificado é checado **antes** da comparação de senha: qualquer pessoa que conheça o email descobre que a conta existe e não foi verificada (vazamento leve de enumeração, contrário ao espírito de "mensagens genéricas").~~ — **Corrigido em PULSO-TASK-167:** a senha agora é validada antes de retornar `403`.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-167 (SEC-06) — Evitar enumeração de contas no login e na recuperação de senha — ✅ corrigido: `loginUser` valida a senha antes de informar email não verificado (`403`).
- PULSO-TASK-230 (TST-05) — Atualizar cards desatualizados — ✅ corrigido: PULSO-FEAT-002, PULSO-TASK-005 e PULSO-EPIC-001 passaram a citar o redirect para `DEFAULT_AUTHENTICATED_ROUTE` (`/dashboard`).
