---
card_id: "PULSO-TASK-215"
title: "Corrigir o sentido da conversão das pretensões (RN-070/RF-040) (PRD-11)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-095"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [TASK] Corrigir o sentido da conversão das pretensões (RN-070/RF-040) (PRD-11)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-095 · Achado **PRD-11** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

As pretensões são digitadas em BRL e convertidas para a moeda local; o requisito descreve o contrário.

## ✅ Critérios de Aceite

- Comportamento alinhado ao RF-040, ou o requisito é revisado e documentado

## 📎 Specs relacionadas

- PULSO-FEAT-025: `Hyperion/.github/plans/specs/PULSO-EPIC-005/PULSO-FEAT-025-pretensoes-e-observacoes-de-viagem/`
- PULSO-FEAT-028: `Hyperion/.github/plans/specs/PULSO-EPIC-005/PULSO-FEAT-028-frontend-detalhe-da-viagem/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-215

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
