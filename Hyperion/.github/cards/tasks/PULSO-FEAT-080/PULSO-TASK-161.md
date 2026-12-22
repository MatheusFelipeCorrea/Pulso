---
card_id: "PULSO-TASK-161"
title: "Backend — Socket.IO com JWT, salas e CORS"
status: "Done"
type: "Task"
priority: "Highest"
sprint: "Sprint-8"
story_points: null
reporter: null
parent: "PULSO-FEAT-080"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Tempo Real"
---

# [TASK] Backend — Socket.IO com JWT, salas e CORS

> **Contexto:** Sprint-8 · Feature PULSO-FEAT-080.

## 📝 Descrição

Salas `user:{id}` (automática) e `group:{grupoId}` (valida `MembroGrupo`). Reutilizar o matcher de origens `*` do `app.js`. Encerrar o servidor no `shutdown`.

## 🛠️ Implementação

### Arquivos

- `src/realtime/socketServer.js` — `initSocket(httpServer)`
- `src/realtime/socketAuth.js` — valida JWT do handshake
- `server.js` — inicializa após `http.createServer(app)`
- package.json — `socket.io`

## ✅ Definition of Done

- Lint e testes verdes (`npm run lint` / `npm test`)
- Sem `AMQP_URL` o comportamento atual é preservado
- Branch `feat/pulso-task-161-<slug>` → PR para `Sprint-8`

## 📋 Resumo

### ✅ Concluído
- Escopo definido

### ✅ Entregue
- Implementado e testado na Sprint-8 (PR #618)
