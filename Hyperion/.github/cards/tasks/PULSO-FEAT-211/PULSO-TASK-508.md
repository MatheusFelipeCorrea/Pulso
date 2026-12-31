---
card_id: "PULSO-TASK-508"
title: "API: Ajustes do orçamento"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-211"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Ajustes do orçamento

> **Contexto:** Feature PULSO-FEAT-211 · Épico PULSO-EPIC-009 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/budgetService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/budgetController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/budgetRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/budgetSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- A sobra é calculada na leitura; o alerta acompanha o limite atual
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] A sobra acumulada deve ser recalculada quando o mês anterior mudar (RF-555)
- [ ] O usuário deve poder copiar o orçamento de qualquer mês (RF-556)
- [ ] O total gasto deve incluir as categorias sem limite, identificadas à parte (RF-557)
- [ ] A comparação com a renda deve somar os benefícios (VA e VR) (RF-558)
- [ ] Após o aumento de um limite, o sistema deve poder alertar novamente (RF-559)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
