---
card_id: "PULSO-TASK-192"
title: "Mostrar só lembretes futuros no calendário (RN-100) (PRD-10)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-089"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Regra de Negócio"
---

# [TASK] Mostrar só lembretes futuros no calendário (RN-100) (PRD-10)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-089 · Achado **PRD-10** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O calendário marca lembretes vencidos e pagos, e "próximos vencimentos" inclui vencidos.

## ✅ Critérios de Aceite

- Calendário segue a RN-100, ou a regra é revisada e documentada
- Testes cobrem o filtro

## 📎 Specs relacionadas

- PULSO-FEAT-032: `Hyperion/.github/plans/specs/PULSO-EPIC-006/PULSO-FEAT-032-calendario-financeiro-visao-mes-e-dia/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-192

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
