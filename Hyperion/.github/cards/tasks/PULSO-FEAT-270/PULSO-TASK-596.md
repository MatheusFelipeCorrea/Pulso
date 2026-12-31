---
card_id: "PULSO-TASK-596"
title: "API: Semana a semana e mês apertado"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-270"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Semana a semana e mês apertado

> **Contexto:** Feature PULSO-FEAT-270 · Épico PULSO-EPIC-009 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/budgetService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/budgetController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/budgetRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/budgetSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- O modo apertado é um percentual aplicado ao mês escolhido, sem alterar o limite original
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O orçamento deve mostrar quanto foi gasto em cada semana do mês (RF-826)
- [ ] O usuário deve poder ligar um modo de mês apertado, que reduz os limites em um percentual e pode ser desfeito (RF-827)
- [ ] O modo apertado não deve mexer nas categorias marcadas como essenciais (RF-828)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
