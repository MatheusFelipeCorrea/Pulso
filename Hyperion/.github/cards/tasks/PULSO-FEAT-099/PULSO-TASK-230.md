---
card_id: "PULSO-TASK-230"
title: "Atualizar cards desatualizados (TST-05)"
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
  - "Documentação"
---

# [TASK] Atualizar cards desatualizados (TST-05)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-099 · Achado **TST-05** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Cards com nomes de arquivo, enums, rotas e redirects desatualizados (ex.: `/transactions` × `/dashboard`, `DIVISAO_IGUAL` × `IGUAL`, `?origemId=` × `?origem=`).

## ✅ Critérios de Aceite

- Cards refletem o código atual

## 📎 Specs relacionadas

- PULSO-FEAT-002: `Hyperion/.github/plans/specs/PULSO-EPIC-001/PULSO-FEAT-002-login-sessao-jwt-e-logout/`
- PULSO-FEAT-003: `Hyperion/.github/plans/specs/PULSO-EPIC-001/PULSO-FEAT-003-google-oauth-2-0/`
- PULSO-FEAT-005: `Hyperion/.github/plans/specs/PULSO-EPIC-001/PULSO-FEAT-005-protecao-de-rotas-e-infraestrutura-de-seguranca/`
- PULSO-FEAT-026: `Hyperion/.github/plans/specs/PULSO-EPIC-005/PULSO-FEAT-026-destinos-capas-e-estimativa-de-passagem/`
- PULSO-FEAT-040: `Hyperion/.github/plans/specs/PULSO-EPIC-008/PULSO-FEAT-040-backend-api-core-de-grupos/`
- PULSO-FEAT-078: `Hyperion/.github/plans/specs/PULSO-EPIC-014/PULSO-FEAT-078-migracao-dos-11-jobs-para-filas/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-230

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
