---
card_id: "PULSO-TASK-225"
title: "Tornar a idempotência e o retry da mensageria confiáveis (BUG-24)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-098"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Arquitetura"
---

# [TASK] Tornar a idempotência e o retry da mensageria confiáveis (BUG-24)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-098 · Achado **BUG-24** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

A idempotência fica só em memória (reinício perde a deduplicação); o retry não tem atraso; as filas não têm TTL.

## ✅ Critérios de Aceite

- Idempotência persistente (banco ou Key Value)
- Retry com atraso crescente
- TTL definido por fila
- Testes cobrem reinício e retry

## 📎 Specs relacionadas

- PULSO-FEAT-077: `Hyperion/.github/plans/specs/PULSO-EPIC-014/PULSO-FEAT-077-infraestrutura-rabbitmq-conexao-topologia-e-publishorrun/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-225

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
