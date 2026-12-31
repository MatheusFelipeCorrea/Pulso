---
card_id: "PULSO-TASK-516"
title: "API: Orçamento fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-215"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Orçamento fase 2

> **Contexto:** Feature PULSO-FEAT-215 · Épico PULSO-EPIC-009 · API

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

- [ ] O sistema deve montar um orçamento inicial pelo modelo 50/30/20 (RF-574)
- [ ] O usuário deve poder definir limites por recurso (dinheiro, VA, VR) (RF-575)
- [ ] O usuário deve poder contar o orçamento de um pagamento ao outro (RF-576)
- [ ] Casal ou casa devem poder ter orçamento compartilhado (RF-577)
- [ ] O usuário deve poder definir um limite para um grupo de categorias (RF-578)
- [ ] O usuário deve poder criar orçamentos de ocasião sem alterar o padrão (RF-579)
- [ ] O usuário deve poder marcar categorias essenciais, que nunca recebem sugestão de corte (RF-580)
- [ ] Reembolsos devem abater o gasto da categoria (RF-581)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
