---
card_id: "PULSO-TASK-256"
title: "API de gamificação: resumo, histórico e preferências"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-103"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "API"
---

# [TASK] API de gamificação: resumo, histórico e preferências

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-103. Endpoints que a tela `/achievements` consome (contrato na feature).

## 🛠️ Implementação

### `api/src/routes/gamificationRoutes.js` (NOVO — CRIAR) + registro em `routes/index.js`
- `GET /api/gamification/resumo`, `GET /api/gamification/historico`, `GET|PATCH /api/gamification/preferencias`, todos com `authMiddleware`

### `api/src/controllers/gamificationController.js` e `api/src/schemas/gamificationSchemas.js` (NOVOS — CRIAR)
- Zod: `dias` 1–30 (padrão 7); `ativa` booleano

### `api/src/services/gamification/resumoService.js` (NOVO — CRIAR)
- Junta streak (`streakAtual`), elo (`calcularElo`), contagem e 5 conquistas mais recentes, desafio do mês (gera se faltar), status do quiz de hoje e dica do dia
- Consultas em paralelo (`Promise.all`)

## ✅ Critérios de Aceite

- Contrato igual ao da PULSO-FEAT-103
- Módulo desligado: `resumo` → `{ ativa: false }`; `historico` → lista vazia; `PATCH` funciona sempre
- `400` para parâmetros inválidos; só dados do usuário autenticado
- Testes de integração das rotas (supertest)

## 📋 Resumo

### ✅ Concluído
- `gamificationRoutes`, `gamificationController`, `gamificationSchemas` (Zod: `dias` 1–30, padrão 7; `ativa` booleano) e `resumoService` com consultas em paralelo
- Testes de integração (supertest): 401 sem token, 400 para parâmetros inválidos, usuário do token

### ⏳ Pendente
- Desafio do mês, quiz de hoje e dica do dia no resumo: PULSO-FEAT-105 e 106
