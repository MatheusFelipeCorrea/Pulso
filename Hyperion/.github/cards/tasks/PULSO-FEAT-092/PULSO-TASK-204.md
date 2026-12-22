---
card_id: "PULSO-TASK-204"
title: "Salvar o orçamento do mês em transação (BUG-15b)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-092"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
---

# [TASK] Salvar o orçamento do mês em transação (BUG-15b)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-092 · Achado **BUG-15b** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

`salvarOrcamentos` faz upserts e remoções sem transação; falha no meio deixa o mês salvo pela metade.

## ✅ Critérios de Aceite

- Gravação em `prisma.$transaction`
- Teste cobre falha no meio

## 📎 Specs relacionadas

- PULSO-FEAT-046: `Hyperion/.github/plans/specs/PULSO-EPIC-009/PULSO-FEAT-046-backend-api-de-orcamentos/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-204

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
