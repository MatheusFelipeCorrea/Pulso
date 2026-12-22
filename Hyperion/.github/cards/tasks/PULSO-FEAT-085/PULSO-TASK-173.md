---
card_id: "PULSO-TASK-173"
title: "Corrigir IDOR no vínculo de meta da compra (SEC-02)"
status: "Done"
type: "Task"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-085"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Cibersegurança"
---

# [TASK] Corrigir IDOR no vínculo de meta da compra (SEC-02)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-085 · Achado **SEC-02** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

`POST /planejamento-compras/:id/vincular-meta` com `metaId` grava o vínculo sem checar se a meta é do usuário nem o status; a resposta expõe dados da meta alheia.

## ✅ Critérios de Aceite

- Meta de outro usuário responde `404`
- Meta CONCLUIDA ou CANCELADA é recusada
- Testes cobrem os dois casos

## 📎 Specs relacionadas

- PULSO-FEAT-054: `Hyperion/.github/plans/specs/PULSO-EPIC-010/PULSO-FEAT-054-vincular-meta-e-marcar-comprado/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-173

## 📋 Resumo

### ✅ Entregue
- `Codigo/Pulso/api/src/services/purchasePlanningService.js`: `vincularMeta` passou a delegar sempre para `resolverMeta`, garantindo que `metaId` pertença ao usuário autenticado (`404` caso contrário) e esteja com status elegível (`ATIVA` ou `PAUSADA`, respondendo `400` para `CONCLUIDA` ou `CANCELADA`).
- `Codigo/Pulso/api/tests/unit/services/purchasePlanningService.test.js`: testes cobrindo meta de outro usuário (`404`), meta `CONCLUIDA`/`CANCELADA` (`400`) e vínculo válido com meta `ATIVA` do próprio usuário.
- Spec `PULSO-FEAT-054` (`spec.bdd.md` e `tasks.md`) atualizada com cenários e registro da correção.
