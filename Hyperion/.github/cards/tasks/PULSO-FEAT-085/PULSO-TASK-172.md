---
card_id: "PULSO-TASK-172"
title: "Apagar os tokens do Google ao desconectar a agenda (SEC-10)"
status: "Backlog"
type: "Task"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-085"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Cibersegurança"
---

# [TASK] Apagar os tokens do Google ao desconectar a agenda (SEC-10)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-085 · Achado **SEC-10** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Desconectar revoga no Google, mas os tokens criptografados continuam no banco.

## ✅ Critérios de Aceite

- `tokensGoogle` é zerado ao desconectar
- Teste cobre a limpeza

## 📎 Specs relacionadas

- PULSO-FEAT-031: `Hyperion/.github/plans/specs/PULSO-EPIC-006/PULSO-FEAT-031-google-calendar-oauth-e-sincronizacao/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-172

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
