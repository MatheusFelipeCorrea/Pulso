---
card_id: "PULSO-TASK-512"
title: "API: Antes de gastar"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-213"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Antes de gastar

> **Contexto:** Feature PULSO-FEAT-213 · Épico PULSO-EPIC-009 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/budgetService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/budgetController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/budgetRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/budgetSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- O "quanto resta" é uma consulta leve, chamada enquanto a pessoa digita
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O orçamento deve mostrar quanto se pode gastar por dia em cada categoria (RF-561)
- [ ] O sistema deve avisar quando o ritmo de gasto indicar estouro (RF-564)
- [ ] O usuário deve poder escolher o percentual dos alertas ou desligá-los (RF-565)
- [ ] O usuário deve poder simular o efeito de uma compra no orçamento (RF-567)
- [ ] Contas fixas do mês devem aparecer como valor comprometido antes do pagamento (RF-568)
- [ ] Ao registrar uma despesa, o sistema deve mostrar quanto resta na categoria antes de salvar (RF-571)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
