---
card_id: "PULSO-FEAT-081"
title: "Notificações em tempo real"
status: "Backlog"
type: "Feature"
priority: "High"
sprint: "Sprint-8"
story_points: null
reporter: null
parent: "PULSO-EPIC-014"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Tempo Real"
---

# [FEATURE] Notificações em tempo real

> **Contexto:** Sprint-8 · Épico PULSO-EPIC-014 (Mensageria e Tempo Real).

## 📝 Descrição

Entregar notificações instantaneamente via WebSocket, no lugar do polling de 30 s.

## ✅ Critérios de Aceite

- Ao criar uma notificação, o servidor emite `notification:new` para `user:{id}`
- `useNotifications` assina o evento e atualiza contador e lista sem recarregar
- Polling permanece apenas como fallback enquanto o socket estiver desconectado
- Variável `VITE_WS_URL` usada pelo front

## 🔗 Sub-issues

- PULSO-TASK-162
- PULSO-TASK-163

## 📋 Resumo

### ✅ Concluído
- Escopo definido e decisões registradas (D-007, D-008, D-010)

### ⏳ Pendente
- PULSO-TASK-162 — Backend — emitir notification:new em tempo real
- PULSO-TASK-163 — Frontend — useNotifications com WebSocket e fallback de polling
