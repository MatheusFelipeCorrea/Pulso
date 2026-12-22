---
card_id: "PULSO-TASK-195"
title: "Limpar e reativar lembretes de cobrança corretamente (BUG-13)"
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
  - "Cron"
---

# [TASK] Limpar e reativar lembretes de cobrança corretamente (BUG-13)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-090 · Achado **BUG-13** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O job de 180 dias não apaga os lembretes vinculados; despagar não reativa o lembrete cancelado.

## ✅ Critérios de Aceite

- Job apaga os lembretes da divisão excluída
- Despagar reativa o lembrete
- Testes cobrem os dois casos

## 📎 Specs relacionadas

- PULSO-FEAT-060: `Hyperion/.github/plans/specs/PULSO-EPIC-011/PULSO-FEAT-060-pagamentos-quitacao-e-saldo/`
- PULSO-FEAT-061: `Hyperion/.github/plans/specs/PULSO-EPIC-011/PULSO-FEAT-061-lembrete-de-cobranca-e-limpeza/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-195

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
