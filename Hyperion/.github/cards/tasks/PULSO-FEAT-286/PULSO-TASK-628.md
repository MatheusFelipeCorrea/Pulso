---
card_id: "PULSO-TASK-628"
title: "API: Cardápio da semana"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-286"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Cardápio da semana

> **Contexto:** Feature PULSO-FEAT-286 · Épico PULSO-EPIC-030 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/groceriesService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/groceriesController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/groceriesRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/index.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/groceriesRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/groceriesSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Refeições ligadas a itens da lista
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O usuário deve poder montar o cardápio da semana e mandar os ingredientes para a lista (RF-871)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
