---
card_id: "PULSO-TASK-187"
title: "Corrigir a edição de transação (recorrência e tags) (BUG-07)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-088"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Frontend"
---

# [TASK] Corrigir a edição de transação (recorrência e tags) (BUG-07)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-088 · Achado **BUG-07** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O `PATCH` descarta `recorrente`/`regraRecorrencia` (a tela mostra o checkbox) e grava os campos antes de validar as tags, deixando atualização parcial em `404`.

## ✅ Critérios de Aceite

- Edição valida tudo antes de gravar e grava em transação
- Recorrência pode ser editada, ou o checkbox não aparece na edição
- Testes cobrem tag inexistente

## 📎 Specs relacionadas

- PULSO-FEAT-012: `Hyperion/.github/plans/specs/PULSO-EPIC-003/PULSO-FEAT-012-backend-api-de-transacoes/`
- PULSO-FEAT-016: `Hyperion/.github/plans/specs/PULSO-EPIC-003/PULSO-FEAT-016-frontend-pagina-de-transacoes/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-187

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
