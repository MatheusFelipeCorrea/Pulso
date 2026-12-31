---
card_id: "PULSO-TASK-509"
title: "Tela: Ajustes do orçamento"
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
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Ajustes do orçamento

> **Contexto:** Feature PULSO-FEAT-211 · Épico PULSO-EPIC-009 · site

## 🎨 Protótipo

- Orçamento: `telas/Orcamento.dc.html`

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

- [ ] Recalcular a sobra (RF-555)
- [ ] Copiar de qualquer mês (RF-556)
- [ ] Total gasto completo (RF-557)
- [ ] Benefícios na renda (RF-558)
- [ ] Alertar de novo (RF-559)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-508 — API: Ajustes do orçamento
- PULSO-TASK-327 — Orçamento e limites no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
