---
card_id: "PULSO-TASK-185"
title: "Não duplicar a ocorrência da mãe recorrente com data futura (BUG-05)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-088"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Regra de Negócio"
---

# [TASK] Não duplicar a ocorrência da mãe recorrente com data futura (BUG-05)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-088 · Achado **BUG-05** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Quando a data da mãe chega, o job cria também uma filha no mesmo dia; o valor conta duas vezes.

## ✅ Critérios de Aceite

- A primeira filha é gerada só no período seguinte ao da mãe
- Teste cobre a mãe futura

## 📎 Specs relacionadas

- PULSO-FEAT-015: `Hyperion/.github/plans/specs/PULSO-EPIC-003/PULSO-FEAT-015-recorrencia-e-geracao-automatica/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-185

## 📋 Resumo

### ✅ Entregue
- `api/src/jobs/recurringTransactions.js`: `isOccurrenceToday` retorna falso quando hoje ≤ data da mãe; a mãe já é o lançamento da sua data e a primeira filha só nasce no período seguinte (vale para WEEKLY, MONTHLY e YEARLY, e também para mãe criada com data de hoje).
- Testes: `api/tests/unit/jobs/recurringTransactions.test.js` › "não cria filha no dia da própria mãe (mãe futura que chegou ou criada hoje) (BUG-05)" e "não cria filha antes da data de uma mãe futura"; os testes existentes que usavam mãe com data de hoje passaram a usar uma mãe do mês anterior (mesma intenção).
- Spec PULSO-FEAT-015: Scenario 3b novo, Scenario 2 ajustado, divergência e correção registradas.
