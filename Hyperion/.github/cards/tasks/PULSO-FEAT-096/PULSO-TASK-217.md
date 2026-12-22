---
card_id: "PULSO-TASK-217"
title: "Habilitar a importação de OFX, CSV e XLSX (RF-155/156/160) (PRD-01)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-096"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Frontend"
---

# [TASK] Habilitar a importação de OFX, CSV e XLSX (RF-155/156/160) (PRD-01)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-096 · Achado **PRD-01** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O upload só aceita PDF; os parsers OFX/CSV/XLSX e o mapeamento de colunas CSV existem, mas são inalcançáveis.

## ✅ Critérios de Aceite

- Middleware e web aceitam os quatro formatos
- Passo de mapeamento CSV acessível
- Testes cobrem o upload de cada formato

## 📎 Specs relacionadas

- PULSO-FEAT-010: `Hyperion/.github/plans/specs/PULSO-EPIC-002/PULSO-FEAT-010-importacao-de-extratos-via-dashboard/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-217

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
