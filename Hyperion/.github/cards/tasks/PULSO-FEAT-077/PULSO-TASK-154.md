---
card_id: "PULSO-TASK-154"
title: "Backend — topologia (exchange, 16 filas e DLQ) e catálogo de filas"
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

# [TASK] Backend — topologia (exchange, 16 filas e DLQ) e catálogo de filas

> **Contexto:** Sprint-8 · Feature PULSO-FEAT-077.

## 📝 Descrição

Exchange topic `pulso.jobs`; fila = `${prefix}.${nome}`; DLQ `${prefix}.dlq` com `x-dead-letter-exchange`. Declaração chamada no boot quando o broker está disponível.

## 🛠️ Implementação

### Arquivos

- `src/messaging/queues.js` — catálogo com nome base, routing key e política (TTL, DLX)
- `src/messaging/topology.js` — `assertTopology()` idempotente

## ✅ Definition of Done

- Lint e testes verdes (`npm run lint` / `npm test`)
- Sem `AMQP_URL` o comportamento atual é preservado
- Branch `feat/pulso-task-154-<slug>` → PR para `Sprint-8`

## 📋 Resumo

### ✅ Concluído
- Escopo definido

### ✅ Entregue
- Implementado e testado na Sprint-8 (PR #615)
