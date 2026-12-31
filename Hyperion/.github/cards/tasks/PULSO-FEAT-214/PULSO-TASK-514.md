---
card_id: "PULSO-TASK-514"
title: "API: Planejar melhor"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-214"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Planejar melhor

> **Contexto:** Feature PULSO-FEAT-214 · Épico PULSO-EPIC-009 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/budgetService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/budgetController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/budgetRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/budgetSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O sistema deve sugerir limites com base no histórico (RF-560)
- [ ] O usuário deve poder definir um teto geral do mês (RF-562)
- [ ] O usuário deve poder mover saldo entre categorias (RF-563)
- [ ] O orçamento deve ter um fechamento do mês com sugestões para o próximo (RF-569)
- [ ] O orçamento deve mostrar o histórico de orçado e gasto por categoria (RF-572)
- [ ] O usuário deve poder excluir um gasto pontual do cálculo do orçamento (RF-573)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
