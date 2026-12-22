---
card_id: "PULSO-FEAT-080"
title: "Servidor Socket.IO com autenticação e salas"
status: "Backlog"
type: "Feature"
priority: "Highest"
sprint: "Sprint-8"
story_points: null
reporter: null
parent: "PULSO-EPIC-014"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Tempo Real"
---

# [FEATURE] Servidor Socket.IO com autenticação e salas

> **Contexto:** Sprint-8 · Épico PULSO-EPIC-014 (Mensageria e Tempo Real).

## 📝 Descrição

Subir Socket.IO no mesmo `http.Server`, autenticando via JWT e organizando salas por usuário e por grupo.

## ✅ Critérios de Aceite

- Handshake rejeita conexões sem JWT válido
- Usuário entra automaticamente em `user:{id}`; entrada em `group:{grupoId}` valida a associação ao grupo
- CORS alinhado ao `CORS_ORIGIN` (inclui padrões `*`) e cookies cross-site
- Funciona atrás do proxy do Render (WebSocket + fallback long-polling)

## 🔗 Sub-issues

- PULSO-TASK-161

## 📋 Resumo

### ✅ Concluído
- Escopo definido e decisões registradas (D-007, D-008, D-010)

### ⏳ Pendente
- PULSO-TASK-161 — Backend — Socket.IO com JWT, salas e CORS
