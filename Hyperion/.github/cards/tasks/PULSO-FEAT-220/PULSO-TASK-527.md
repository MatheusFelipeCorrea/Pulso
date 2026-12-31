---
card_id: "PULSO-TASK-527"
title: "Tela: Formas de dividir"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-220"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Formas de dividir

> **Contexto:** Feature PULSO-FEAT-220 · Épico PULSO-EPIC-011 · site

## 🎨 Protótipo

- Rachar rápido: `telas/DvN.dc.html`
- Dividir em partes: `telas/DvM.dc.html`
- Pessoas e turmas: `telas/DvG.dc.html`
- Rachar rápido (celular): `telas/CelDvN.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/ExpenseSplitPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/expense-split/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/expenseSplitService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Mais de um pagador (RF-598)
- [ ] Redistribuir parte (RF-599)
- [ ] Turmas salvas (RF-600)
- [ ] Resumo do evento (RF-604)
- [ ] Rachar rápido (RF-607)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-526 — API: Formas de dividir
- PULSO-TASK-334 — Dividir despesas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
