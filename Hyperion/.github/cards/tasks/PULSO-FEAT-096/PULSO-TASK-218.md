---
card_id: "PULSO-TASK-218"
title: "Responder 400 para mapeamento de importação inválido (BUG-18)"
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
---

# [TASK] Responder 400 para mapeamento de importação inválido (BUG-18)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-096 · Achado **BUG-18** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

`mapeamento` com JSON inválido em `/analisar` gera `500`.

## ✅ Critérios de Aceite

- Resposta `400` com mensagem clara
- Teste cobre o caso

## 📎 Specs relacionadas

- PULSO-FEAT-010: `Hyperion/.github/plans/specs/PULSO-EPIC-002/PULSO-FEAT-010-importacao-de-extratos-via-dashboard/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-218

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
