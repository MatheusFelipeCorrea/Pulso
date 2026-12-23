---
card_id: "PULSO-TASK-202"
title: "Alinhar o checklist de metas do health score ao score (PRD-15)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-091"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Regra de Negócio"
---

# [TASK] Alinhar o checklist de metas do health score ao score (PRD-15)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-091 · Achado **PRD-15** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O checklist marca metas como ok com 20% de progresso; o score só dá bônus a partir de 30%.

## ✅ Critérios de Aceite

- Mesmo limite nos dois
- Teste cobre `calcularSaudeFinanceira`

## 📎 Specs relacionadas

- PULSO-FEAT-009: `Hyperion/.github/plans/specs/PULSO-EPIC-002/PULSO-FEAT-009-widgets-resumo-e-saude-financeira/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-202

## 📋 Resumo

### ✅ Entregue
- `Codigo/Pulso/api/src/services/dashboardService.js`: constante `PROGRESSO_MINIMO_METAS = 30` usada no bônus do score e no item "metas" do checklist (o limite de 20% ficou comentado); `calcularSaudeFinanceira` exportado.
- Escolhido 30% (regra documentada na PULSO-TASK-019 e no Scenario 5); nenhum dado armazenado muda.
- Testes: `Codigo/Pulso/api/tests/unit/services/dashboardService.test.js` (25% sem bônus e não ok; 30% com bônus e ok; sem metas ok sem bônus).
- Spec PULSO-FEAT-009 atualizada (Scenario 7, divergência e correção registrada).
