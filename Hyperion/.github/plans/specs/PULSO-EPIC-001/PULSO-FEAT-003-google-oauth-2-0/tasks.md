# Tasks — Google OAuth 2.0

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-006 | Backend — Google OAuth e exchange de sessão | `GoogleStrategy` registrada sob demanda (`ensureGoogleStrategy`), rotas `/google`, `/google/callback` e `/oauth/exchange` (com rate limit); `authenticateGoogle` cria/autentica conta e `exchangeOAuthSession` troca o JWT de 60s por cookies. | API | `Codigo/Pulso/api/src/config/passport.js`, `Codigo/Pulso/api/src/routes/authRoutes.js`, `Codigo/Pulso/api/src/services/authService.js`, `Codigo/Pulso/api/src/controllers/authController.js` |
| PULSO-TASK-007 | Frontend — callback OAuth e botão Google | Botão Google em login e cadastro (`loginWithGoogle` → `${API_BASE}/auth/google`) e página `/auth/callback` com estados de carregamento, erro e "Link inválido". | Web | `Codigo/Pulso/web/src/pages/AuthCallback.jsx`, `Codigo/Pulso/web/src/pages/Login.jsx`, `Codigo/Pulso/web/src/pages/Register.jsx`, `Codigo/Pulso/web/src/services/authService.js`, `Codigo/Pulso/web/src/utils/apiBaseUrl.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/authService.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/authService.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/authService.test.js`, `Codigo/Pulso/web/tests/unit/services/authService.test.js` | ⚠️ parcial (exchange e página sem teste) |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/authService.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/authService.test.js` | ⚠️ parcial (`googleId` divergente sem teste) |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/authService.test.js` | ⚠️ parcial (UI sem teste) |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/authService.test.js`, `Codigo/Pulso/api/tests/unit/services/codigoUsoUnicoService.test.js` | ✅ coberto (reuso single-use, entre instâncias e fallback) |

## Divergências entre card e código
- ~~O card manda redirecionar para `/transactions` após o callback; o código usa `DEFAULT_AUTHENTICATED_ROUTE` = `/dashboard`.~~ ✅ Corrigido em PULSO-TASK-230.
- ~~A conta Google existente encontrada por email (com `provedorAuth=GOOGLE` e sem `googleId`) é vinculada ao `googleId` do perfil; esse caminho não aparece no card.~~ ✅ Corrigido em PULSO-TASK-230 (cenário 2 do card).
- ~~O `exchange` é um JWT sem controle de uso único: pode ser trocado mais de uma vez dentro dos 60s.~~ — **Corrigido em PULSO-TASK-169:** `jti` registrado em memória com TTL impede reuso (`401`); desde a PULSO-TASK-232 o registro fica no banco (`codigos_uso_unico`) e vale entre instâncias.
- ~~`Codigo/Pulso/api/tests/unit/utils/googleOAuth.test.js` (citado na PULSO-TASK-012) testa o `OAuth2Client` de `google-auth-library`, que não é usado no login via Passport.~~ ✅ Corrigido em PULSO-TASK-230: a PULSO-TASK-012 descreve o teste como do Google Calendar.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-169 (SEC-08) — Tornar de uso único o código de troca do login Google — ✅ corrigido: JWT de exchange passa a incluir `jti` e o consumo é registrado em memória com TTL, rejeitando segunda troca com `401`.
- PULSO-TASK-232 — Persistir no banco o uso único do state OAuth e do exchange code — ✅ corrigido: o `jti` consumido passa a ser gravado (hash SHA-256) na tabela `codigos_uso_unico` via `codigoUsoUnicoService`; `P2002` rejeita o reuso entre instâncias e após restart, e o controle em memória ficou só como fallback quando o banco falha.
- PULSO-TASK-230 (TST-05) — Atualizar cards desatualizados — ✅ corrigido: PULSO-TASK-007 cita o redirect para `/dashboard`, o card da feature descreve o vínculo do `googleId` em conta Google existente e a PULSO-TASK-012 deixa claro o escopo de `googleOAuth.test.js`.
