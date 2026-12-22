---
card_id: "PULSO-TASK-160"
title: "Backend — event.calendar-sync e event.ai-insights (stub)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-8"
story_points: null
reporter: null
parent: "PULSO-FEAT-079"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Mensageria"
---

# [TASK] Backend — event.calendar-sync e event.ai-insights (stub)

> **Contexto:** Sprint-8 · Feature PULSO-FEAT-079.

## 📝 Descrição

Sincronização com Google Agenda sai do caminho da requisição. Fila de IA fica pronta para a Fase 4.

## 🛠️ Implementação

### Arquivos

- `src/messaging/consumers/calendarSyncConsumer.js`
- `src/messaging/consumers/aiInsightsConsumer.js` (stub documentado)

## ✅ Definition of Done

- Lint e testes verdes (`npm run lint` / `npm test`)
- Sem `AMQP_URL` o comportamento atual é preservado
- Branch `feat/pulso-task-160-<slug>` → PR para `Sprint-8`

## 📋 Resumo

### ✅ Concluído
- Escopo definido

### ✅ Entregue
- Implementado e testado na Sprint-8 (PR #617)
