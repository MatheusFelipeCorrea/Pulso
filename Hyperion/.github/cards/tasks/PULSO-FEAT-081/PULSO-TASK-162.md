---
card_id: "PULSO-TASK-162"
title: "Backend — emitir notification:new em tempo real"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-8"
story_points: null
reporter: null
parent: "PULSO-FEAT-081"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Tempo Real"
---

# [TASK] Backend — emitir notification:new em tempo real

> **Contexto:** Sprint-8 · Feature PULSO-FEAT-081.

## 📝 Descrição

Emissão após persistência; falha de socket nunca bloqueia a criação da notificação.

## 🛠️ Implementação

### Arquivos

- `src/services/notificationService.js` — chama `emitToUser(userId, "notification:new", payload)`
- `src/realtime/emitters.js`

## ✅ Definition of Done

- Lint e testes verdes (`npm run lint` / `npm test`)
- Sem `AMQP_URL` o comportamento atual é preservado
- Branch `feat/pulso-task-162-<slug>` → PR para `Sprint-8`

## 📋 Resumo

### ✅ Concluído
- Escopo definido

### ✅ Entregue
- Implementado e testado na Sprint-8 (PR #618)
