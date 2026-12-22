---
card_id: "PULSO-TASK-170"
title: "Validar o tipo do JWT e revalidar a sessão do socket (SEC-05)"
status: "Done"
type: "Task"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-084"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Cibersegurança"
---

# [TASK] Validar o tipo do JWT e revalidar a sessão do socket (SEC-05)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-084 · Achado **SEC-05** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O `authMiddleware` HTTP e o handshake do Socket.IO aceitam qualquer JWT com `sub`, inclusive o token de troca OAuth. O socket não revalida a sessão depois do handshake: segue ativo após o token expirar ou após logout.

## ✅ Critérios de Aceite

- HTTP e socket aceitam só access token (checagem de `type`)
- Socket é desconectado quando o access token expira ou no logout
- Testes cobrem token de outro tipo e expiração

## 📎 Specs relacionadas

- PULSO-FEAT-005: `Hyperion/.github/plans/specs/PULSO-EPIC-001/PULSO-FEAT-005-protecao-de-rotas-e-infraestrutura-de-seguranca/`
- PULSO-FEAT-080: `Hyperion/.github/plans/specs/PULSO-EPIC-014/PULSO-FEAT-080-servidor-socket-io-com-autenticacao-e-salas/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-170

## 📋 Resumo

### ✅ Entregue
- `Codigo/Pulso/api/src/utils/tokenUtils.js`: `signAccessToken` passa a incluir `type: 'access'` (`ACCESS_TOKEN_TYPE`) e expõe `getUserIdFromAccessToken`.
- `Codigo/Pulso/api/src/middlewares/authMiddleware.js` e `Codigo/Pulso/api/src/realtime/socketAuth.js`: exigem `decoded.type === 'access'`, rejeitando tokens de troca OAuth (`oauth_exchange`) ou sem tipo.
- `Codigo/Pulso/api/src/realtime/socketServer.js`, `emitters.js`, `authService.js` e `authController.js`: conexões Socket.IO são desconectadas automaticamente quando o access token atinge `exp` (além de bloquear pacotes de sessões expiradas) e quando o usuário faz logout ou redefine a senha (`disconnectUserSockets`).
- Testes adicionados em `tests/unit/tokenUtils.test.js`, `tests/unit/middlewares/authMiddleware.test.js` e `tests/integration/realtime.test.js` cobrindo token de outro tipo, expiração e desconexão no logout.
- Specs `PULSO-FEAT-005` e `PULSO-FEAT-080` atualizadas.
