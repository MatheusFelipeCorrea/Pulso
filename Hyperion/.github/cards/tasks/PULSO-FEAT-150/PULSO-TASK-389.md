---
card_id: "PULSO-TASK-389"
title: "API: Dependentes, mesada, assistente e lista de compras"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-150"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Dependentes, mesada, assistente e lista de compras

> **Contexto:** Feature PULSO-FEAT-150 · Épico PULSO-EPIC-024 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/householdService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/householdController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/householdRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/householdRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/householdSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Dependente é membro sem conta; a mesada é uma conta fixa da casa
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O sistema deve permitir cadastrar dependentes sem conta e ver quanto cada um custa (RF-299)
- [ ] O sistema deve permitir registrar e acompanhar mesada (RF-300)
- [ ] O assistente deve registrar despesas da casa em linguagem natural (ex.: "mercado 200, é da casa") (RF-301)
- [ ] O sistema deve oferecer uma lista de compras do espaço, que vira despesa ao ser concluída (RF-302)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
