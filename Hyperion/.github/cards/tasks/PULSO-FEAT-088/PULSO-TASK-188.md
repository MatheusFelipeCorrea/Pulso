---
card_id: "PULSO-TASK-188"
title: "Tratar recorrência mensal nos dias 29 a 31 (BUG-08)"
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

### ⏳ Pendente
- Corrigir e testar
