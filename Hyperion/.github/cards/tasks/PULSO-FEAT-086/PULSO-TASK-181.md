---
card_id: "PULSO-TASK-181"
title: "Voltar ao polling quando o chat:join é negado (BUG-23)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-086"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Frontend"
---

# [TASK] Voltar ao polling quando o chat:join é negado (BUG-23)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-086 · Achado **BUG-23** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O front ignora o ack negado do `chat:join` e fica sem atualização do chat até reconectar.

## ✅ Critérios de Aceite

- Ack negado mantém o polling ativo
- Teste cobre o fallback

## 📎 Specs relacionadas

- PULSO-FEAT-082: `Hyperion/.github/plans/specs/PULSO-EPIC-014/PULSO-FEAT-082-chat-de-grupo-em-tempo-real/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-181

## 📋 Resumo

### ✅ Entregue
- `web/src/hooks/useRealtime.js`: novo hook `useGroupChatRoom(grupoId, conectado)` que emite `chat:join` com callback de ack e só retorna `true` com `{ ok: true }`; ack negado/ausente ou desconexão mantém `false`; ao sair emite `chat:leave`.
- `web/src/pages/GroupDetailPage.jsx`: o efeito antigo de `chat:join` (sem ack) ficou comentado; os pollings de 3 s (chat) e 30 s (grupo) e o `chat:typing` passam a depender da sala confirmada, não só da conexão.
- Testes: `web/tests/unit/hooks/useGroupChatRoom.test.js` (ack ok, ack negado, sem conexão, desconexão).
- Spec FEAT-082 atualizada (Scenarios 7 e 8).
