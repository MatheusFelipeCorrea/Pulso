---
card_id: "PULSO-TASK-208"
title: "Criar a UI para desvincular meta e escolher a categoria do item (PRD-13b)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-093"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Frontend"
  - "UX / UI"
---

# [TASK] Criar a UI para desvincular meta e escolher a categoria do item (PRD-13b)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-093 · Achado **PRD-13b** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

`handleDesvincular` não é passado a nenhum componente e o formulário não envia `categoria`.

## ✅ Critérios de Aceite

- Botão de desvincular meta no item
- Campo de categoria no formulário

## 📎 Specs relacionadas

- PULSO-FEAT-056: `Hyperion/.github/plans/specs/PULSO-EPIC-010/PULSO-FEAT-056-frontend-pagina-e-componentes/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-208

## 📋 Resumo

### ✅ Entregue
- `Codigo/Pulso/web/src/components/features/purchase-planning/PurchaseItemCard.jsx` e `PurchasePlanningPage.jsx`: conectado `handleDesvincular` ao card do item por meio do botão "Desvincular meta" (com estado de loading `unlinking`) quando há meta vinculada.
- `Codigo/Pulso/web/src/utils/purchasePlanningUtils.js` e `PurchaseItemFormModal.jsx`: adicionado `CATEGORIA_OPTIONS` e campo `Select` de `Categoria` no formulário de criação/edição, enviando `categoria` no payload quando selecionada (mantendo inferência automática pelo nome quando não informada na criação).
- `Codigo/Pulso/web/tests/unit/pages/purchasePlanningPage.test.jsx`: testes automatizados cobrindo o botão "Desvincular meta" e a seleção/envio de `categoria` no formulário.
- Spec `PULSO-FEAT-056` (`spec.bdd.md` e `tasks.md`) atualizada.
