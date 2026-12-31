---
card_id: "PULSO-TASK-517"
title: "Tela: Orçamento fase 2"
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
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Orçamento fase 2

> **Contexto:** Feature PULSO-FEAT-215 · Épico PULSO-EPIC-009 · site

## 🎨 Protótipo

- Começar pelo 50/30/20: `telas/Or50.dc.html`
- Ajustar limites: `telas/Limites.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/BudgetPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/budget/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/budgetService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] 50/30/20 (RF-574)
- [ ] Por recurso (RF-575)
- [ ] Entre pagamentos (RF-576)
- [ ] Casal ou casa (RF-577)
- [ ] Grupos de categorias (RF-578)
- [ ] Ocasião (RF-579)
- [ ] Categorias essenciais (RF-580)
- [ ] Reembolso (RF-581)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-516 — API: Orçamento fase 2
- PULSO-TASK-327 — Orçamento e limites no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
