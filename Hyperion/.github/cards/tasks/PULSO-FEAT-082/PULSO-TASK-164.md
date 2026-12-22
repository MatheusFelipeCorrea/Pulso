---
card_id: "PULSO-TASK-164"
title: "Backend — eventos do chat de grupo (enviar, digitando, lido)"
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

# [TASK] Backend — eventos do chat de grupo (enviar, digitando, lido)

> **Contexto:** Sprint-8 · Feature PULSO-FEAT-082.

## 📝 Descrição

Eventos: `chat:join`, `chat:message`, `chat:typing`. Persistir com Prisma e emitir para `group:{id}`. Validar associação e limites de tamanho.

## 🛠️ Implementação

### Arquivos

- `src/realtime/groupChatHandlers.js`
- `src/services/groupChatService.js` — reaproveita persistência existente

## ✅ Definition of Done

- Lint e testes verdes (`npm run lint` / `npm test`)
- Sem `AMQP_URL` o comportamento atual é preservado
- Branch `feat/pulso-task-164-<slug>` → PR para `Sprint-8`

## 📋 Resumo

### ✅ Concluído
- Escopo definido

### ✅ Entregue
- Implementado e testado na Sprint-8 (PR #618)
