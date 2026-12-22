---
card_id: "PULSO-TASK-163"
title: "Frontend — useNotifications com WebSocket e fallback de polling"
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

# [TASK] Frontend — useNotifications com WebSocket e fallback de polling

> **Contexto:** Sprint-8 · Feature PULSO-FEAT-081.

## 📝 Descrição

Remover o `POLL_MS` fixo como caminho principal. Testes Vitest do hook cobrindo evento e fallback.

## 🛠️ Implementação

### Arquivos

- `web/src/services/socketClient.js` — cliente Socket.IO com `VITE_WS_URL`
- `web/src/hooks/useNotifications.js` — assina `notification:new`; polling só quando desconectado
- web/package.json — `socket.io-client`

## ✅ Definition of Done

- Lint e testes verdes (`npm run lint` / `npm test`)
- Sem `AMQP_URL` o comportamento atual é preservado
- Branch `feat/pulso-task-163-<slug>` → PR para `Sprint-8`

## 📋 Resumo

### ✅ Concluído
- Escopo definido

### ✅ Entregue
- Implementado e testado na Sprint-8 (PR #618)
