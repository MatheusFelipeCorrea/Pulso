---
card_id: "PULSO-TASK-630"
title: "API: Lista da casa e uso sem internet"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-287"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Lista da casa e uso sem internet

> **Contexto:** Feature PULSO-FEAT-287 · Épico PULSO-EPIC-030 · API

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

- A lista da casa usa o espaço da Casa; no celular, a lista abre sem internet
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] A lista deve poder ser compartilhada com a casa, em tempo real (RF-872)
- [ ] A lista deve funcionar sem internet no celular e sincronizar depois (RF-873)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
