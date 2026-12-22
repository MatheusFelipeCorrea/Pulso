---
card_id: "PULSO-TASK-211"
title: "Revalidar o prazo ao editar a data do empréstimo (BUG-17)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-094"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Regra de Negócio"
---

# [TASK] Revalidar o prazo ao editar a data do empréstimo (BUG-17)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-094 · Achado **BUG-17** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Editar só `dataEmprestimo` não revalida o prazo salvo; o prazo pode ficar antes do empréstimo.

## ✅ Critérios de Aceite

- Edição valida o prazo contra a nova data
- Teste cobre o caso

## 📎 Specs relacionadas

- PULSO-FEAT-064: `Hyperion/.github/plans/specs/PULSO-EPIC-012/PULSO-FEAT-064-backend-api-core-de-dividas/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-211

## 📋 Resumo

### ✅ Entregue
- `debtService.editarDivida`: quando só `dataEmprestimo` muda e a dívida tem prazo salvo, valida o prazo contra a nova data e responde `400` "Prazo de devolução deve ser posterior à data do empréstimo"; o prazo salvo não é alterado.
- Testes: describe "editar só a data do empréstimo (PULSO-TASK-211)" em `debtService.test.js` (rejeita data igual/posterior, aceita data anterior, aceita quando não há prazo).
- Spec FEAT-064 (Scenario 6 e `tasks.md`) atualizada.
