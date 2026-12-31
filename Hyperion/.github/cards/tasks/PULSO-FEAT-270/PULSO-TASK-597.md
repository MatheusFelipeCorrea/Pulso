---
card_id: "PULSO-TASK-597"
title: "Tela: Semana a semana e mês apertado"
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
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Semana a semana e mês apertado

> **Contexto:** Feature PULSO-FEAT-270 · Épico PULSO-EPIC-009 · site

## 🎨 Protótipo

- Orçamento: `telas/Orcamento.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/BudgetPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/budget/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/budgetService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Um botão liga, outro desfaz
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O orçamento deve mostrar quanto foi gasto em cada semana do mês (RF-826)
- [ ] O usuário deve poder ligar um modo de mês apertado, que reduz os limites em um percentual e pode ser desfeito (RF-827)
- [ ] O modo apertado não deve mexer nas categorias marcadas como essenciais (RF-828)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-596 — API: Semana a semana e mês apertado
- PULSO-TASK-327 — Orçamento e limites no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
