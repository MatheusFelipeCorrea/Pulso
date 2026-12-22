---
card_id: "PULSO-TASK-155"
title: "Backend — publishOrRun, consumidores idempotentes, retry e DLQ"
status: "Done"
type: "Task"
priority: "Highest"
sprint: "Sprint-8"
story_points: null
reporter: null
parent: "PULSO-FEAT-077"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Infraestrutura"
  - "Mensageria"
---

# [TASK] Backend — publishOrRun, consumidores idempotentes, retry e DLQ

> **Contexto:** Sprint-8 · Feature PULSO-FEAT-077.

## 📝 Descrição

Retry limitado (header `x-retries`, máx. 3) e envio para DLQ ao exceder. `publishOrRun` executa `localHandler` quando o canal não está pronto ou a publicação falha.

## 🛠️ Implementação

### Arquivos

- `src/messaging/publisher.js` — `publishOrRun(queue, payload, localHandler)`
- `src/messaging/consumer.js` — `registerConsumer(queue, handler, { prefetch })`
- `src/messaging/idempotency.js` — chave de deduplicação por `messageId`

## ✅ Definition of Done

- Lint e testes verdes (`npm run lint` / `npm test`)
- Sem `AMQP_URL` o comportamento atual é preservado
- Branch `feat/pulso-task-155-<slug>` → PR para `Sprint-8`

## 📋 Resumo

### ✅ Concluído
- Escopo definido

### ✅ Entregue
- Implementado e testado na Sprint-8 (PR #615)
