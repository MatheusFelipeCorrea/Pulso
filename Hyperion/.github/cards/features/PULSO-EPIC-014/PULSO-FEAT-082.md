---
card_id: "PULSO-FEAT-082"
title: "Chat de grupo em tempo real"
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

# [FEATURE] Chat de grupo em tempo real

> **Contexto:** Sprint-8 · Épico PULSO-EPIC-014 (Mensageria e Tempo Real).

## 📝 Descrição

Substituir o `setInterval` do chat de grupo por eventos WebSocket.

## ✅ Critérios de Aceite

- Mensagem enviada aparece para todos os membros conectados sem polling
- Eventos de digitação e leitura (opcional) isolados por sala
- Persistência continua pela API REST/Prisma existente
- Remover os `setInterval` de `GroupDetailPage.jsx` mantendo fallback quando desconectado

## 🔗 Sub-issues

- PULSO-TASK-164
- PULSO-TASK-165

## 📋 Resumo

### ✅ Concluído
- Escopo definido e decisões registradas (D-007, D-008, D-010)

### ⏳ Pendente
- PULSO-TASK-164 — Backend — eventos do chat de grupo (enviar, digitando, lido)
- PULSO-TASK-165 — Frontend — GroupDetailPage com WebSocket (remover setInterval)
