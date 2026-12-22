---
card_id: "PULSO-TASK-196"
title: "Gravar pagamentos e lembrete de cobrança em transação (BUG-15e)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-090"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
---

# [TASK] Gravar pagamentos e lembrete de cobrança em transação (BUG-15e)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-090 · Achado **BUG-15e** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Pagar/despagar e criar o lembrete com o vínculo N:N são escritas separadas; falha no meio deixa estado parcial.

## ✅ Critérios de Aceite

- Operações rodam em `prisma.$transaction`
- Teste cobre falha no meio

## 📎 Specs relacionadas

- PULSO-FEAT-060: `Hyperion/.github/plans/specs/PULSO-EPIC-011/PULSO-FEAT-060-pagamentos-quitacao-e-saldo/`
- PULSO-FEAT-061: `Hyperion/.github/plans/specs/PULSO-EPIC-011/PULSO-FEAT-061-lembrete-de-cobranca-e-limpeza/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-196

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
