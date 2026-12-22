---
card_id: "PULSO-TASK-198"
title: "Impedir a edição de meta concluída via PATCH (BUG-14)"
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
  - "Regra de Negócio"
---

# [TASK] Impedir a edição de meta concluída via PATCH (BUG-14)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-091 · Achado **BUG-14** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

`PATCH` com `status: 'CONCLUIDA'` mais outros campos altera nome, prazo e `valorAlvo` de meta já concluída.

## ✅ Critérios de Aceite

- Meta concluída só aceita mudança de status permitida
- Teste cobre a tentativa

## 📎 Specs relacionadas

- PULSO-FEAT-020: `Hyperion/.github/plans/specs/PULSO-EPIC-004/PULSO-FEAT-020-aportes-e-ciclo-de-vida-da-meta/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-198

## 📋 Resumo

### ✅ Entregue
- `api/src/services/metaService.js` (`editarMeta`): em meta CONCLUIDA, qualquer campo além de `status: 'CONCLUIDA'` responde `400` "Meta concluída não pode ser alterada" sem gravar; reenviar só o status devolve a meta sem atualizar (preserva `concluidaEm`). Regra antiga mantida comentada.
- Testes: `api/tests/unit/services/metaService.test.js` › bloco "editar meta concluída (BUG-14)" (3 casos).
- Spec PULSO-FEAT-020: Scenario 5, divergência e correção registradas.
