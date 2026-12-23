---
card_id: "PULSO-TASK-158"
title: "Testes — fallback sem broker e idempotência dos consumidores"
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
  - "Testes"
---

# [TASK] Testes — fallback sem broker e idempotência dos consumidores

> **Contexto:** Sprint-8 · Feature PULSO-FEAT-078.

## 📝 Descrição

Cobrir: broker ausente executa localmente; mensagem repetida não duplica efeito; excedeu retries vai para DLQ (este caso fica em `tests/unit/messaging/consumer.test.js`, não no teste de integração).

## 🛠️ Implementação

### Arquivos

- `tests/unit/messaging/publisher.test.js` (testes do `publishOrRun`)
- `tests/unit/messaging/idempotency.test.js`
- `tests/integration/jobs-queue.test.js` (broker mockado)

## ✅ Definition of Done

- Lint e testes verdes (`npm run lint` / `npm test`)
- Sem `AMQP_URL` o comportamento atual é preservado
- Branch `feat/pulso-task-158-<slug>` → PR para `Sprint-8`

## 📋 Resumo

### ✅ Concluído
- Escopo definido

### ✅ Entregue
- Implementado e testado na Sprint-8 (PR #616)
