---
card_id: "PULSO-TASK-212"
title: "Calcular e exibir o saldo líquido das dívidas (RN-080) (PRD-03)"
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
  - "Frontend"
  - "Regra de Negócio"
---

# [TASK] Calcular e exibir o saldo líquido das dívidas (RN-080) (PRD-03)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-094 · Achado **PRD-03** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

A RN-080 define "me devem − eu devo", mas nem a API nem a tela calculam.

## ✅ Critérios de Aceite

- API devolve o saldo líquido
- Tela exibe o saldo líquido
- Teste cobre o cálculo

## 📎 Specs relacionadas

- PULSO-FEAT-066: `Hyperion/.github/plans/specs/PULSO-EPIC-012/PULSO-FEAT-066-saldo-consolidado-e-contadores/`
- PULSO-FEAT-068: `Hyperion/.github/plans/specs/PULSO-EPIC-012/PULSO-FEAT-068-frontend-pagina-e-componentes/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-212

## 📋 Resumo

### ✅ Entregue
- API: `debtService.calcularResumo` (via `montarResumo`) devolve `saldoLiquido` = me devem − eu devo, em string com 2 casas (negativo = a pagar); campos existentes inalterados.
- Web: `DebtSummaryCards` ganhou o card "Saldo líquido" (sinal +, legenda "A receber" / "A pagar" / "Tudo equilibrado"); se a API não enviar `saldoLiquido`, calcula pelos totais. Grade de resumo passou a 3 colunas (1 no celular).
- Testes: `debtService.test.js` (positivo, negativo e zero) e `web/tests/unit/components/debtSummaryCards.test.jsx` (4 testes).
- Specs FEAT-066 (Scenarios 1 e 2, `tasks.md`, `story.md`) e FEAT-068 (`tasks.md`) atualizadas.
