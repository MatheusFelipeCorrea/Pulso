---
card_id: "PULSO-TASK-159"
title: "Backend — event.notification e event.email"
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

# [TASK] Backend — event.notification e event.email

> **Contexto:** Sprint-8 · Feature PULSO-FEAT-079.

## 📝 Descrição

Notificação persiste no banco e dispara evento de tempo real (FEAT-081); e-mail transacional vai para a fila com fallback síncrono.

## 🛠️ Implementação

### Arquivos

- `src/services/notificationService.js` — publica evento em vez de efeito direto
- `src/providers/emailProvider.js` — envio via consumidor
- `src/messaging/consumers/notificationConsumer.js`, `emailConsumer.js`

## ✅ Definition of Done

- Lint e testes verdes (`npm run lint` / `npm test`)
- Sem `AMQP_URL` o comportamento atual é preservado
- Branch `feat/pulso-task-159-<slug>` → PR para `Sprint-8`

## 📋 Resumo

### ✅ Concluído
- Escopo definido

### ✅ Entregue
- Implementado e testado na Sprint-8 (PR #617)
