---
card_id: "PULSO-TASK-222"
title: "Revisar o conteúdo da homepage (PRD-07)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-097"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Frontend"
  - "UX / UI"
---

# [TASK] Revisar o conteúdo da homepage (PRD-07)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-097 · Achado **PRD-07** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

"+5.000 usuários" e depoimentos fictícios; Dashboard com selo "Em breve"; links sociais genéricos; não há seções de roadmap e preços.

## ✅ Critérios de Aceite

- Sem números ou depoimentos inventados
- Selos alinhados ao que existe
- Links sociais reais ou removidos
- Âncoras do menu apontam para seções existentes

## 📎 Specs relacionadas

- PULSO-FEAT-037: `Hyperion/.github/plans/specs/PULSO-EPIC-007/PULSO-FEAT-037-secoes-de-marketing-e-modulos/`
- PULSO-FEAT-038: `Hyperion/.github/plans/specs/PULSO-EPIC-007/PULSO-FEAT-038-header-footer-mobile-e-estilos/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-222

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
