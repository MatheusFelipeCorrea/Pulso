---
card_id: "PULSO-TASK-165"
title: "Frontend — GroupDetailPage com WebSocket (remover setInterval)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-8"
story_points: null
reporter: null
parent: "PULSO-FEAT-082"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Tempo Real"
---

# [TASK] Frontend — GroupDetailPage com WebSocket (remover setInterval)

> **Contexto:** Sprint-8 · Feature PULSO-FEAT-082.

## 📝 Descrição

Substituir os dois `setInterval`, mesclar mensagens recebidas via socket com o histórico paginado e manter fallback de polling apenas sem conexão.

## 🛠️ Implementação

### Arquivos

- `web/src/pages/GroupDetailPage.jsx`
- `web/src/utils/groupDetailUtils.js`

## ✅ Definition of Done

- Lint e testes verdes (`npm run lint` / `npm test`)
- Sem `AMQP_URL` o comportamento atual é preservado
- Branch `feat/pulso-task-165-<slug>` → PR para `Sprint-8`

## 📋 Resumo

### ✅ Concluído
- Escopo definido

### ✅ Entregue
- Implementado e testado na Sprint-8 (PR #618)
