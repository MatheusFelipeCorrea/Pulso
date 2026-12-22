---
card_id: "PULSO-TASK-190"
title: "Corrigir validação e sincronização da API de lembretes (BUG-10)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-089"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
---

# [TASK] Corrigir validação e sincronização da API de lembretes (BUG-10)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-089 · Achado **BUG-10** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

`repetirCadaDias` é descartado pelo Zod; editar com Google desconectado grava e depois responde `400`; `PATCH` com `pago` não remove o evento do Google.

## ✅ Critérios de Aceite

- Zod aceita `repetirCadaDias`
- Edição e criação têm o mesmo comportamento com Google desconectado
- `PATCH` com `pago: true` segue a RN-099
- Testes cobrem os três casos

## 📎 Specs relacionadas

- PULSO-FEAT-030: `Hyperion/.github/plans/specs/PULSO-EPIC-006/PULSO-FEAT-030-backend-api-de-lembretes/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-190

## 📋 Resumo

### ✅ Entregue
- `api/src/schemas/reminderSchemas.js`: `criarLembreteSchema` e `atualizarLembreteSchema` aceitam `repetirCadaDias` (inteiro positivo, `null` para desligar).
- `api/src/services/reminderService.js`: a edição grava `repetirCadaDias`; com `sincronizarGoogle` ativo e Google desconectado, grava e responde com `sincronizado: false` (como a criação); `PATCH` com `pago: true` remove o evento do Google e não re-sincroniza (RN-099).
- Testes: novo `tests/unit/schemas/reminderSchemas.test.js` e casos novos em `tests/unit/services/reminderService.test.js`.
- Decisão registrada: falhas do Google com a conta conectada continuam propagando o erro na edição (só o caso "desconectado" foi igualado à criação).
