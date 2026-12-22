---
card_id: "PULSO-TASK-201"
title: "Ajustar a tela de metas (concluída, vencida, filtro de prazo, RF-029) (PRD-12)"
status: "Backlog"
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
  - "Frontend"
  - "Regra de Negócio"
---

# [TASK] Ajustar a tela de metas (concluída, vencida, filtro de prazo, RF-029) (PRD-12)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-091 · Achado **PRD-12** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Meta concluída não tem botão de editar; meta vencida não salva sem trocar o prazo; filtro de prazo sem campo; não há sugestão semanal (RF-029).

## ✅ Critérios de Aceite

- Meta concluída permite corrigir aportes (com reabertura)
- Editar meta vencida não exige trocar o prazo
- Campo de filtro de prazo na tela
- Sugestão semanal exibida

## 📎 Specs relacionadas

- PULSO-FEAT-019: `Hyperion/.github/plans/specs/PULSO-EPIC-004/PULSO-FEAT-019-calculos-progresso-e-reserva-de-emergencia/`
- PULSO-FEAT-021: `Hyperion/.github/plans/specs/PULSO-EPIC-004/PULSO-FEAT-021-frontend-pagina-de-metas/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-201

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
