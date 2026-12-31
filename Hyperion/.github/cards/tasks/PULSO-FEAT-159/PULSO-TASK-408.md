---
card_id: "PULSO-TASK-408"
title: "Tela: Contas agendadas e saldo correto"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-159"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Contas agendadas e saldo correto

> **Contexto:** Feature PULSO-FEAT-159 · Épico PULSO-EPIC-003 · site

## 🎨 Protótipo

- Transações: `telas/Transacoes.dc.html`
- Decidir um lançamento: `telas/JanelaT.dc.html`
- Com conta atrasada: `telas/TrAtras.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/TransactionsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/transactions/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/transactionService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- A faixa "Esperando você" junta o que falta confirmar
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Lançamento futuro fica pendente e fora dos saldos (RF-330)
- [ ] Recorrência que começa no futuro não entra no total acumulado (RF-330)
- [ ] Agendar conta ou receita e confirmar com "paguei" ou "recebi" (RF-331)
- [ ] Lançamentos futuros já gravados são convertidos para pendentes
- [ ] Lembrete com valor e conta agendada são a mesma coisa no sistema
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-407 — API: Contas agendadas e saldo correto
- PULSO-TASK-324 — Transações e nova transação no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
