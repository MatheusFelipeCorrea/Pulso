---
card_id: "PULSO-TASK-157"
title: "Backend — jobs de limpeza via fila"
status: "Done"
type: "Task"
priority: "Highest"
sprint: "Sprint-8"
story_points: null
reporter: null
parent: "PULSO-FEAT-078"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Mensageria"
---

# [TASK] Backend — jobs de limpeza via fila

> **Contexto:** Sprint-8 · Feature PULSO-FEAT-078.

## 📝 Descrição

Filas: `token-cleanup`, `unverified-cleanup`, `debt-cleanup`, `expense-split-cleanup`, `notification-cleanup`, `chat-cleanup`. Registrar consumidores no boot e manter `/api/cron/*` chamando `publishOrRun`.

## 🛠️ Implementação

### Arquivos

- `src/jobs/tokenCleanupJob.js`, `unverifiedAccountCleanupJob.js`, `debtCleanupJob.js`, `expenseSplitCleanupJob.js`, `notificationCleanupJob.js`, `chatCleanupJob.js`

## ✅ Definition of Done

- Lint e testes verdes (`npm run lint` / `npm test`)
- Sem `AMQP_URL` o comportamento atual é preservado
- Branch `feat/pulso-task-157-<slug>` → PR para `Sprint-8`

## 📋 Resumo

### ✅ Concluído
- Escopo definido

### ✅ Entregue
- Implementado e testado na Sprint-8 (PR #616)
