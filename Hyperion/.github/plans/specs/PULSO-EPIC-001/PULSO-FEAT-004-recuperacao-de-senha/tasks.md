# Tasks — Recuperação de senha

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-008 | Backend — recuperação e reset de senha | `requestPasswordReset` (anti-enumeração, ignora contas sem senha ou não EMAIL), `validateResetToken` e `resetPassword` (bcrypt, limpa token, revoga todas as sessões); controller limpa cookies; rate limits próprios para forgot e reset. | API | `Codigo/Pulso/api/src/services/authService.js`, `Codigo/Pulso/api/src/controllers/authController.js`, `Codigo/Pulso/api/src/routes/authRoutes.js`, `Codigo/Pulso/api/src/middlewares/authRateLimit.js`, `Codigo/Pulso/api/src/providers/emailProvider.js` |
| PULSO-TASK-009 | Frontend — telas de recuperação de senha | 4 telas do fluxo (pedir, email enviado, redefinir com `PasswordStrengthBar`, sucesso) e schemas Zod `forgotPasswordSchema` / `resetPasswordSchema`. | Web | `Codigo/Pulso/web/src/pages/ForgotPassword.jsx`, `Codigo/Pulso/web/src/pages/ForgotPasswordEmailSent.jsx`, `Codigo/Pulso/web/src/pages/ResetPassword.jsx`, `Codigo/Pulso/web/src/pages/ResetPasswordSuccess.jsx`, `Codigo/Pulso/web/src/schemas/authSchemas.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/authService.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/authService.test.js` | ⚠️ parcial (Google-only sem teste) |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/authService.test.js`, `Codigo/Pulso/web/tests/unit/services/authService.test.js` | ⚠️ parcial (tela sem teste) |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/authService.test.js`, `Codigo/Pulso/api/tests/unit/controllers/authController.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/authService.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/web/tests/unit/schemas/authSchemas.test.js` | ⚠️ parcial (API sem teste) |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/authService.test.js` | ✅ coberto |

## Divergências entre card e código
- ~~A PULSO-TASK-008 diz que `GET /reset-password/:token` retorna email mascarado; o código retorna o email completo (`usuario.email`) para quem tiver o token.~~ — **Corrigido em PULSO-TASK-168:** `validateResetToken` retorna o email mascarado (`maskEmail`).
- ~~O card promete "resposta sempre genérica", mas a falha de envio do email para uma conta real retorna `503`, o que difere da resposta para email inexistente (`200`) e permite enumeração quando o SMTP está fora.~~ — **Corrigido em PULSO-TASK-167:** falha de envio registra log e mantém resposta `200` genérica.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-167 (SEC-06) — Evitar enumeração de contas no login e na recuperação de senha — ✅ corrigido: `requestPasswordReset` responde sempre com mensagem genérica e registra falha de SMTP apenas no log.
- PULSO-TASK-168 (SEC-07) — Mascarar o email no GET /reset-password/:token — ✅ corrigido: `validateResetToken` aplica `maskEmail` antes de devolver o email da conta.
