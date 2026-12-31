---
card_id: "PULSO-TASK-414"
title: "Tela: Organizar lançamentos"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-162"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Organizar lançamentos

> **Contexto:** Feature PULSO-FEAT-162 · Épico PULSO-EPIC-003 · site

## 🎨 Protótipo

- Transações: `telas/Transacoes.dc.html`
- Várias de uma vez: `telas/TrLote.dc.html`
- Categorias: `telas/Categorias.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/TransactionsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/transactions/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/transactionService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/tags/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/tagService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Ações em lote (RF-335)
- [ ] Categoria visível em cada lançamento da lista (RF-337)
- [ ] Filtro por faixa de valor (RF-338)
- [ ] Mover lançamentos e excluir a categoria antiga (RF-339)
- [ ] As tags saem do Pulso: API, telas, filtros, exportações e testes
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-413 — API: Organizar lançamentos
- PULSO-TASK-324 — Transações e nova transação no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
