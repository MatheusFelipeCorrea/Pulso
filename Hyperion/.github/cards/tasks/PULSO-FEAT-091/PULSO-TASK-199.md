---
card_id: "PULSO-TASK-199"
title: "Gravar aportes de meta em transação (RN-062) (BUG-15a)"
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

# [TASK] Gravar aportes de meta em transação (RN-062) (BUG-15a)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-091 · Achado **BUG-15a** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Criar o aporte e atualizar `valorAtual` são escritas separadas; aportes simultâneos podem passar do alvo.

## ✅ Critérios de Aceite

- Aporte e atualização rodam em transação, recalculando pela soma
- Teste cobre a regra

## 📎 Specs relacionadas

- PULSO-FEAT-020: `Hyperion/.github/plans/specs/PULSO-EPIC-004/PULSO-FEAT-020-aportes-e-ciclo-de-vida-da-meta/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-199

## 📋 Resumo

### ✅ Entregue
- `api/src/repositories/metaRepository.js`: novo `registrarAporteComSoma` em `prisma.$transaction` — `updateMany` com `increment` trava a linha da meta (serializa aportes simultâneos), cria o aporte, recalcula `valorAtual` pela soma dos aportes, aborta com 400 se passar do alvo (RN-062) e conclui a meta quando atinge o alvo.
- `api/src/services/metaService.js` (`registrarAporte`): usa a nova função; a notificação `META_ATINGIDA` sai só após o commit. Fluxo antigo mantido comentado.
- Testes: novo `api/tests/unit/repositories/metaRepository.test.js` (4 casos) e `metaService.test.js` ajustado (+ caso do aporte concorrente; notificação verificada).
- Fora do escopo: `excluirAporte` segue recalculando por subtração e sem transação (divergência registrada na spec).
