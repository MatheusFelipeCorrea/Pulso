---
card_id: "PULSO-TASK-416"
title: "Tela: Ajuste de saldo, parcelas e reembolso"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-163"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Ajuste de saldo, parcelas e reembolso

> **Contexto:** Feature PULSO-FEAT-163 · Épico PULSO-EPIC-003 · site

## 🎨 Protótipo

- Ajustar saldo: `telas/TrAjuste.dc.html`
- Me devolveram: `telas/TrDev.dc.html`
- Decidir um lançamento: `telas/JanelaT.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/TransactionsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/transactions/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/transactionService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Ajustar saldo informando o valor real (RF-344)
- [ ] Parcelar sem cartão (RF-346)
- [ ] Reembolso e estorno abatem o gasto (RF-347)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-415 — API: Ajuste de saldo, parcelas e reembolso
- PULSO-TASK-324 — Transações e nova transação no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
