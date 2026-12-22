---
card_id: "PULSO-TASK-193"
title: "Usar o fuso do app em datas de lembretes, calendário e metas (BUG-21)"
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
---

# [TASK] Usar o fuso do app em datas de lembretes, calendário e metas (BUG-21)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-089 · Achado **BUG-21** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Filtro `?mes=` de lembretes, dias do calendário e sugestão de metas usam o fuso do servidor; o resto do sistema usa o fuso do app.

## ✅ Critérios de Aceite

- Todos usam os utilitários de fuso (`dateTimezone`)
- Testes cobrem bordas de mês

## 📎 Specs relacionadas

- PULSO-FEAT-019: `Hyperion/.github/plans/specs/PULSO-EPIC-004/PULSO-FEAT-019-calculos-progresso-e-reserva-de-emergencia/`
- PULSO-FEAT-030: `Hyperion/.github/plans/specs/PULSO-EPIC-006/PULSO-FEAT-030-backend-api-de-lembretes/`
- PULSO-FEAT-032: `Hyperion/.github/plans/specs/PULSO-EPIC-006/PULSO-FEAT-032-calendario-financeiro-visao-mes-e-dia/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-193

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
