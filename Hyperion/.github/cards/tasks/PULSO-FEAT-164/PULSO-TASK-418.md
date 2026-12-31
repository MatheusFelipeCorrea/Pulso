---
card_id: "PULSO-TASK-418"
title: "Tela: Recursos da fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-164"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Recursos da fase 2

> **Contexto:** Feature PULSO-FEAT-164 · Épico PULSO-EPIC-003 · site

## 🎨 Protótipo

- Nova transação: `telas/Janela.dc.html`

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

- [ ] Subcategorias (RF-349)
- [ ] Modelos de lançamento (RF-350)
- [ ] Dividir em várias categorias (RF-351)
- [ ] Sugerir recorrência (RF-352)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-417 — API: Recursos da fase 2
- PULSO-TASK-324 — Transações e nova transação no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
