---
card_id: "PULSO-TASK-227"
title: "Escrever os testes prometidos pelas features de QA (TST-02)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-099"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "QA / Testes"
---

# [TASK] Escrever os testes prometidos pelas features de QA (TST-02)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-099 · Achado **TST-02** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Features de QA marcadas Done sem os testes: homepage, grupos, compras e metas; `dashboardService` está excluído da cobertura.

## ✅ Critérios de Aceite

- Testes da homepage (`LandingPage`, redirect, header)
- Testes de grupos (metas, aportes, chat, membros)
- Testes de compras e metas prometidos
- `dashboardService` volta à cobertura

## 📎 Specs relacionadas

- PULSO-FEAT-006: `Hyperion/.github/plans/specs/PULSO-EPIC-002/PULSO-FEAT-006-backend-agregacao-get-dashboard/`
- PULSO-FEAT-022: `Hyperion/.github/plans/specs/PULSO-EPIC-004/PULSO-FEAT-022-qa-testes-de-metas/`
- PULSO-FEAT-039: `Hyperion/.github/plans/specs/PULSO-EPIC-007/PULSO-FEAT-039-qa-testes-da-homepage/`
- PULSO-FEAT-045: `Hyperion/.github/plans/specs/PULSO-EPIC-008/PULSO-FEAT-045-qa-testes-de-grupos/`
- PULSO-FEAT-057: `Hyperion/.github/plans/specs/PULSO-EPIC-010/PULSO-FEAT-057-qa-testes-de-planejamento-de-compra/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-227

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
