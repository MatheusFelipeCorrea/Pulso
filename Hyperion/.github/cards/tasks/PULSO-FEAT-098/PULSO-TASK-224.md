---
card_id: "PULSO-TASK-224"
title: "Deduplicar o contador de notificações em tempo real (BUG-22)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-098"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Frontend"
  - "Notificações"
---

# [TASK] Deduplicar o contador de notificações em tempo real (BUG-22)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-098 · Achado **BUG-22** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O contador soma 1 a cada `notification:new` sem checar o `id`.

## ✅ Critérios de Aceite

- Contador ignora `id` já recebido
- Teste cobre a reentrega

## 📎 Specs relacionadas

- PULSO-FEAT-081: `Hyperion/.github/plans/specs/PULSO-EPIC-014/PULSO-FEAT-081-notificacoes-em-tempo-real/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-224

## 📋 Resumo

### ✅ Entregue
- `Codigo/Pulso/web/src/hooks/useNotifications.js`: `useNotificationCount` agora mantém um `Set` limitado de `id`s já recebidos em `notification:new` e ignora reentregas duplicadas do mesmo `id`.
- `Codigo/Pulso/web/tests/unit/hooks/useNotificationsRealtime.test.js`: teste automatizado cobrindo reentrega de evento com o mesmo `id` e incremento apenas para `id` novo.
- Spec `PULSO-FEAT-081` atualizada.
