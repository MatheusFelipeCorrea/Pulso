---
card_id: "PULSO-TASK-156"
title: "Backend — jobs de alertas e recorrência via fila"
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

# [TASK] Backend — jobs de alertas e recorrência via fila

> **Contexto:** Sprint-8 · Feature PULSO-FEAT-078.

## 📝 Descrição

Filas: `budget-alert`, `debt-alert`, `reminder-alert`, `reminder-recurrence`, `recurring-transactions`. Cada consumidor chama a função de execução já existente (sem alterar regra de negócio).

## 🛠️ Implementação

### Arquivos

- `src/jobs/budgetAlertJob.js`, `debtAlertJob.js`, `reminderAlertJob.js`, `reminderRecurrenceJob.js`, `recurringTransactions.js`
- `server.js` — schedulers passam a chamar `publishOrRun`

## ✅ Definition of Done

- Lint e testes verdes (`npm run lint` / `npm test`)
- Sem `AMQP_URL` o comportamento atual é preservado
- Branch `feat/pulso-task-156-<slug>` → PR para `Sprint-8`

## 📋 Resumo

### ✅ Concluído
- Escopo definido

### ✅ Entregue
- Implementado e testado na Sprint-8 (PR #616)
