---
card_id: "PULSO-TASK-216"
title: "Garantir o limite de 8 moedas favoritas sob concorrência (BUG-15d)"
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
---

# [TASK] Garantir o limite de 8 moedas favoritas sob concorrência (BUG-15d)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-095 · Achado **BUG-15d** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

A checagem do limite é `count` + `create` sem transação; requisições simultâneas passam de 8.

## ✅ Critérios de Aceite

- Checagem e criação na mesma transação
- Teste cobre o limite

## 📎 Specs relacionadas

- PULSO-FEAT-023: `Hyperion/.github/plans/specs/PULSO-EPIC-005/PULSO-FEAT-023-backend-api-de-moedas/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-216

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
