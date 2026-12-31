---
card_id: "PULSO-EPIC-001"
title: "Autenticação"
status: "Backlog"
type: "Epic"
priority: "Highest"
sprint: null
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: "2026-08-26T15:29:21.000Z"
categories:
  - "web"
  - "Backend"
  - "Banco de Dados"
  - "Cibersegurança"
  - "Frontend"
  - "Regra de Negócio"
---


# [EPIC] Autenticação

> **Contexto:** Sistema completo de autenticação e autorização do Pulso — base de segurança para todos os módulos financeiros. Deve cobrir cadastro email/senha com verificação, login JWT (access + refresh rotativo), sessão em cookies `httpOnly`, recuperação de senha, Google OAuth 2.0, middleware de rotas protegidas e 9 telas auth responsivas (claro/escuro).

**Refs:** RF-001–006 · RF-303–312 · RN-131–143

> **Revisão (dez/2026):** RF-001–006 estão entregues. O código foi relido e gerou as correções (FEAT-151) e melhorias (FEAT-152) abaixo, ainda não implementadas.

## 🎯 Objetivos

- Cadastro com bcrypt (12 rounds), token de verificação (24h) e seed de categorias padrão
- Login por email e senha + checkbox "Lembrar-me" (refresh 30 dias)
- Google OAuth via Passport + troca de sessão `POST /auth/oauth/exchange`
- Recuperação de senha (token 1h) com invalidação de todos os refresh tokens
- Sessão JWT: access 15min + refresh rotativo 7d (single-use, revoga sessão em replay)
- Cookies `pulso_access` / `pulso_refresh` (`httpOnly`, `Secure` prod, `SameSite`)
- Rate limit 5 req/min **por rota** (9 instâncias independentes)
- Job diário: remove contas email não verificadas > 30 dias

## 🎭 Telas e fluxos

| Rota | Tela | Fluxos principais |
|------|------|-------------------|
| `/register` | Cadastro | Nome, email, senha, termos; Google; força de senha |
| `/register/email-sent` | Email enviado | Reenviar verificação; ir para login |
| `/verify-email/:token` | Verificar email | Valida token; redirect login |
| `/login` | Login | Email + senha; lembrar-me; Google; reenviar verificação |
| `/auth/callback` | Callback OAuth | `?exchange=` → cookies + redirect área logada |
| `/forgot-password` | Recuperar senha | Envia email reset (anti-enumeração) |
| `/forgot-password/email-sent` | Reset enviado | Feedback + voltar login |
| `/reset-password/:token` | Nova senha | Valida token; checklist senha forte |
| `/reset-password/success` | Senha alterada | CTA login |

**Layout:** `AuthLayout` · **Redirect autenticado:** `DEFAULT_AUTHENTICATED_ROUTE` → `/dashboard`

## 🔗 Integrações

| Módulo | Integração |
|--------|------------|
| Categorias | `categoryService.seedCategoriasPadrao` no cadastro (email e Google) |
| Gamificação | Criar `Sequencia` no cadastro |
| Configurações | `ConfiguracaoUsuario` criada junto ao usuário (tema CLARO default) |
| Cron | `unverifiedAccountCleanupJob` via `cronController.daily` |
| Rotas protegidas | `authMiddleware` em `/auth/me` e demais módulos da API |

## 🎨 Protótipo

- Entrar: `telas/Entrar.dc.html`
- Digitou o nome de usuário: `telas/EnNome.dc.html`
- Google, o aceite dos termos: `telas/EnGoogle.dc.html`
- Link enviado: `telas/EnLink.dc.html`
- Link do email venceu: `telas/EnVenc1.dc.html`
- Link da senha venceu: `telas/EnVenc2.dc.html`
- Confirma o email: `telas/EnConfirma.dc.html`
- Senha nova: `telas/EnNova.dc.html`
- Segurança: `telas/SgCfg.dc.html`
- Ligar, conectar o app: `telas/SgDu1.dc.html`
- Ligar, conferir o código: `telas/SgDu2.dc.html`
- Os códigos reserva: `telas/SgDu3.dc.html`
- O código das duas etapas: `telas/EnCodigo.dc.html`
- Muitas tentativas: `telas/EnLimite.dc.html`
- Clicou em Não fui eu: `telas/EnNaofui.dc.html`
- Emails de segurança: `telas/Emails.dc.html`
- Emails da conta: `telas/EmailsConta.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-FEAT-001
- PULSO-FEAT-002
- PULSO-FEAT-003
- PULSO-FEAT-004
- PULSO-FEAT-005
- PULSO-FEAT-151 — Segurança da conta e do acesso
- PULSO-FEAT-152 — Avisos e proteções extras da conta

## 📋 Resumo

### ✅ Concluído
- PULSO-FEAT-001 a 005 (RF-001–006)
- Sessões ativas, alterar senha e conectar o Google no perfil (PULSO-EPIC-021)

### ⏳ Pendente
- Codar o que o protótipo aprovado em 30/12/2026 trouxe (features em Backlog)
- PULSO-FEAT-151 e 152

### ✅ Decidido com o PO
- Login somente por email: o nome não é único e pode impedir o acesso
- Biometria só no app Android (RF-313, no módulo mobile); sem login com a Apple
