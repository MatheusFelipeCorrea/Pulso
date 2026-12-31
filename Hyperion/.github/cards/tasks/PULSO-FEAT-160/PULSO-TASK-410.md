---
card_id: "PULSO-TASK-410"
title: "Tela: Recorrências"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-160"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Recorrências

> **Contexto:** Feature PULSO-FEAT-160 · Épico PULSO-EPIC-003 · site

## 🎨 Protótipo

- O que se repete: `telas/Repete.dc.html`
- Agendar e repetir: `telas/TrRepetir.dc.html`
- O que se repete: `telas/TrRepete.dc.html`
- Valor que muda: `telas/TrQuanto.dc.html`
- Só essa ou as próximas: `telas/TrSerie.dc.html`
- Lançou o salário à mão: `telas/TrSal.dc.html`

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

- [ ] Editar "só esta" ou "esta e as próximas" (RF-332)
- [ ] Tela de recorrentes com próxima data, total mensal e pausa (RF-333)
- [ ] Valor variável com estimativa (RF-341)
- [ ] Dia fixo ou enésimo dia útil, escolhido pelo usuário (RF-342)
- [ ] Receita a confirmar a partir do valor e da data informados pelo usuário; nada fixo no sistema (RF-343)
- [ ] Débito automático também espera confirmação
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-409 — API: Recorrências
- PULSO-TASK-324 — Transações e nova transação no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
