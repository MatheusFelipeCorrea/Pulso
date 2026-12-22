---
card_id: "PULSO-TASK-184"
title: "Copiar o recurso de destino nas transferências recorrentes (BUG-04)"
status: "Backlog"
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

# [TASK] Copiar o recurso de destino nas transferências recorrentes (BUG-04)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-088 · Achado **BUG-04** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O job cria as filhas de uma transferência recorrente sem `recursoDestino`; o saldo só sai da origem.

## ✅ Critérios de Aceite

- Filhas herdam `recursoDestino`
- Teste cobre a geração

## 📎 Specs relacionadas

- PULSO-FEAT-014: `Hyperion/.github/plans/specs/PULSO-EPIC-003/PULSO-FEAT-014-transferencias-entre-recursos/`
- PULSO-FEAT-015: `Hyperion/.github/plans/specs/PULSO-EPIC-003/PULSO-FEAT-015-recorrencia-e-geracao-automatica/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-184

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
