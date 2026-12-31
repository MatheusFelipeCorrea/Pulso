---
card_id: "PULSO-TASK-622"
title: "API: PJ e freela: clientes e imposto"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-283"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: PJ e freela: clientes e imposto

> **Contexto:** Feature PULSO-FEAT-283 · Épico PULSO-EPIC-029 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/workService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/workController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/workRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/index.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/workRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/workSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Clientes e recebimentos ligados às receitas; a alíquota é informada pelo usuário
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] Quem trabalha por conta deve poder registrar clientes e o que cada um tem a pagar (RF-861)
- [ ] O sistema deve sugerir quanto separar para imposto, com percentual informado pelo usuário (RF-862)
- [ ] O sistema deve sugerir um valor fixo mensal para o usuário se pagar, a partir da média (RF-863)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
