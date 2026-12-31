---
card_id: "PULSO-TASK-521"
title: "Tela: Divisão ligada às finanças"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-217"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Divisão ligada às finanças

> **Contexto:** Feature PULSO-FEAT-217 · Épico PULSO-EPIC-011 · site

## 🎨 Protótipo

- Dividir despesas: `telas/Divisao.dc.html`
- Recebi, ou deixar pra lá: `telas/DvR.dc.html`
- Decidir um lançamento: `telas/JanelaT.dc.html`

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

- [ ] Saldo, gasto e devoluções (RF-582)
- [ ] Histórico permanente (RF-588)
- [ ] Dividir lançamento existente (RF-596)
- [ ] Perguntar ao excluir (RF-606)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-520 — API: Divisão ligada às finanças
- PULSO-TASK-334 — Dividir despesas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
