---
card_id: "PULSO-TASK-523"
title: "Tela: Pessoas e acertos"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-218"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Pessoas e acertos

> **Contexto:** Feature PULSO-FEAT-218 · Épico PULSO-EPIC-011 · site

## 🎨 Protótipo

- A página da pessoa: `telas/DvJu.dc.html`
- Acertar com uma pessoa: `telas/DvA.dc.html`
- Acertar com todo mundo: `telas/DvT.dc.html`
- Pessoas e turmas: `telas/DvG.dc.html`
- Pagou a mais, vira crédito: `telas/DvX.dc.html`
- A página da pessoa (celular): `telas/CelDvJ.dc.html`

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

- [ ] Pessoas salvas (RF-590)
- [ ] Saldo por pessoa (RF-591)
- [ ] Acertar tudo (RF-592)
- [ ] Pagamento parcial (RF-593)
- [ ] Compensar valores (RF-597)
- [ ] Visão única de quem me deve (RF-602)
- [ ] Crédito por pagamento a mais (RF-605)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-522 — API: Pessoas e acertos
- PULSO-TASK-334 — Dividir despesas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
