---
card_id: "PULSO-TASK-188"
title: "Tratar recorrência mensal nos dias 29 a 31 (BUG-08)"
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

# [TASK] Tratar recorrência mensal nos dias 29 a 31 (BUG-08)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-088 · Achado **BUG-08** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Recorrência `MONTHLY` em dias 29–31 pula meses mais curtos.

## ✅ Critérios de Aceite

- Em meses curtos a ocorrência cai no último dia do mês
- Teste cobre fevereiro

## 📎 Specs relacionadas

- PULSO-FEAT-015: `Hyperion/.github/plans/specs/PULSO-EPIC-003/PULSO-FEAT-015-recorrencia-e-geracao-automatica/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-188

## 📋 Resumo

### ✅ Entregue
- `api/src/jobs/recurringTransactions.js`: novo `diaAlvoNoMes` (dia da base limitado ao último dia do mês corrente); `FREQ=MONTHLY` usa esse dia, então séries em 29–31 caem em 28/02 (29/02 em bissexto), 30/04 etc.; meses de 31 dias seguem no dia 31. `FREQ=YEARLY` de 29/02 cai em 28/02 em anos não bissextos.
- Testes: `api/tests/unit/jobs/recurringTransactions.test.js` › bloco "MONTHLY nos dias 29 a 31 (BUG-08)" (fevereiro, bissexto, abril, mês de 31 dias e YEARLY 29/02).
- Spec PULSO-FEAT-015: Scenario 2b, divergência e correção registradas.
