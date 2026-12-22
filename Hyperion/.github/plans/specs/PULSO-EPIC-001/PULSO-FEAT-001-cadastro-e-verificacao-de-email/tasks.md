# Tasks — Cadastro e verificação de email

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-001 | Banco de dados — modelos de usuário e verificação | Model `Usuario` (email `@unique`, `senhaHash?`, `provedorAuth`, `googleId?` `@unique`, `verificado`, tokens de verificação/reset), `ConfiguracaoUsuario` 1:1 com cascade, enum `ProvedorAuth` e índices por email/tokens. | Banco | `Codigo/Pulso/api/prisma/schema.prisma` |
| PULSO-TASK-002 | Backend — cadastro, verificação e reenvio de email | `registerUser`, `verifyEmail` e `resendVerificationEmail` com Zod, bcrypt 12, token 24h, seed de categorias, `emailPendente` em falha de SMTP e P2002 → 409; rotas com rate limit próprio. | API | `Codigo/Pulso/api/src/services/authService.js`, `Codigo/Pulso/api/src/controllers/authController.js`, `Codigo/Pulso/api/src/routes/authRoutes.js`, `Codigo/Pulso/api/src/schemas/authSchemas.js`, `Codigo/Pulso/api/src/utils/prismaErrors.js`, `Codigo/Pulso/api/src/providers/emailProvider.js` |
| PULSO-TASK-003 | Frontend — telas de cadastro e verificação | Páginas de cadastro (com `PasswordStrengthBar` e botão Google), "email enviado" com reenvio e verificação por link que redireciona para `/login?verified=true|already`. | Web | `Codigo/Pulso/web/src/pages/Register.jsx`, `Codigo/Pulso/web/src/pages/RegisterEmailSent.jsx`, `Codigo/Pulso/web/src/pages/VerifyEmail.jsx`, `Codigo/Pulso/web/src/components/auth/PasswordStrengthHints.jsx`, `Codigo/Pulso/web/src/schemas/authSchemas.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/authService.test.js`, `Codigo/Pulso/api/tests/unit/controllers/authController.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/authService.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/authService.test.js`, `Codigo/Pulso/web/tests/unit/schemas/authSchemas.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/authService.test.js` | ⚠️ parcial (P2002 sem teste) |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/authService.test.js` | ⚠️ parcial (tela web sem teste) |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/authService.test.js` | ✅ coberto |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/authService.test.js` | ✅ coberto |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/authService.test.js` | ⚠️ parcial (`503` sem teste) |

## Divergências entre card e código
- O card diz que a resposta com `emailPendente` deve orientar o reenvio: a API devolve essa mensagem, mas `Register.jsx` ignora `emailPendente` e só navega para `/register/email-sent`.
- A mensagem de senha fraca cita "1 maiúscula, 1 número e 1 caractere especial", mas o regex também exige 1 minúscula (RN-131).
- O envio de email passa por `emitEvent(EVENT_QUEUES.EMAIL, …)` (fila com retentativa quando há broker), não por chamada direta a `sendVerificationEmail` como descreve a task.
