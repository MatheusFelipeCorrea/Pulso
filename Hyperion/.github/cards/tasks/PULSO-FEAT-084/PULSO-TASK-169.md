---
card_id: "PULSO-TASK-169"
title: "Tornar de uso único o código de troca do login Google (SEC-08)"
status: "Backlog"
type: "Task"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-084"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Cibersegurança"
---

# [TASK] Tornar de uso único o código de troca do login Google (SEC-08)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-084 · Achado **SEC-08** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O `exchange` do login Google é um JWT que pode ser trocado mais de uma vez dentro dos 60 s.

## ✅ Critérios de Aceite

- O código só pode ser trocado uma vez (registro do `jti` usado ou equivalente)
- Segunda troca responde `401`
- Teste cobre o reuso

## 📎 Specs relacionadas

- PULSO-FEAT-003: `Hyperion/.github/plans/specs/PULSO-EPIC-001/PULSO-FEAT-003-google-oauth-2-0/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-169

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
