---
card_id: "PULSO-TASK-200"
title: "Corrigir X-Total-Pages de metas com limite acima de 100 (BUG-16a)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-091"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
---

# [TASK] Corrigir X-Total-Pages de metas com limite acima de 100 (BUG-16a)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-091 · Achado **BUG-16a** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

`limite` não tem máximo no schema; o repositório corta em 100, mas as páginas são calculadas com o valor bruto.

## ✅ Critérios de Aceite

- Schema limita `limite` a 100
- Teste cobre o cabeçalho

## 📎 Specs relacionadas

- PULSO-FEAT-018: `Hyperion/.github/plans/specs/PULSO-EPIC-004/PULSO-FEAT-018-backend-api-de-metas/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-200

## 📋 Resumo

### ✅ Entregue
- `api/src/schemas/metaSchemas.js`: `limite` da listagem com `.max(100)` (o web usa no máximo 50).
- `api/src/services/metaService.js` (`listarMetas`): páginas calculadas com `min(limite, 100)`, o mesmo teto do repositório.
- Testes: novos `api/tests/unit/schemas/metaSchemas.test.js` e `api/tests/unit/controllers/metaController.test.js` (cabeçalhos `X-Total-Count`/`X-Total-Pages`/`X-Current-Page`).
- Spec PULSO-FEAT-018: Scenario 3b, divergência e correção registradas.
