---
card_id: "PULSO-TASK-153"
title: "Backend — módulo amqpConnection (singleton, canais e reconexão)"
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

# [TASK] Backend — módulo amqpConnection (singleton, canais e reconexão)

> **Contexto:** Sprint-8 · Feature PULSO-FEAT-077.

## 📝 Descrição

Conexão única com `heartbeat`, backoff exponencial na reconexão, encerramento gracioso em SIGTERM (integrar ao `shutdown` do `server.js`). Sem `AMQP_URL`, o módulo entra em modo `disabled` sem lançar erro.

## 🛠️ Implementação

### Arquivos

- `src/messaging/amqpConnection.js` — `connect()`, `getPublishChannel()`, `getConsumeChannel()`, `close()`
- `config/env.js` — `AMQP_URL`, `AMQP_QUEUE_PREFIX` (default `local`)
- package.json — dependência `amqplib`

## ✅ Definition of Done

- Lint e testes verdes (`npm run lint` / `npm test`)
- Sem `AMQP_URL` o comportamento atual é preservado
- Branch `feat/pulso-task-153-<slug>` → PR para `Sprint-8`

## 📋 Resumo

### ✅ Concluído
- Escopo definido

### ✅ Entregue
- Implementado e testado na Sprint-8 (PR #615)
