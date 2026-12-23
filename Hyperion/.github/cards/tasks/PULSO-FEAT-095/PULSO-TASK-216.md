---
card_id: "PULSO-TASK-216"
title: "Garantir o limite de 8 moedas favoritas sob concorrência (BUG-15d)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-095"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
---

# [TASK] Garantir o limite de 8 moedas favoritas sob concorrência (BUG-15d)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-095 · Achado **BUG-15d** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

A checagem do limite é `count` + `create` sem transação; requisições simultâneas passam de 8.

## ✅ Critérios de Aceite

- Checagem e criação na mesma transação
- Teste cobre o limite

## 📎 Specs relacionadas

- PULSO-FEAT-023: `Hyperion/.github/plans/specs/PULSO-EPIC-005/PULSO-FEAT-023-backend-api-de-moedas/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-216

## 📋 Resumo

### ✅ Entregue
- `Codigo/Pulso/api/src/repositories/moedaFavoritaRepository.js`: nova `criarComLimite` faz `count` + `create` dentro de `prisma.$transaction` com `isolationLevel: 'Serializable'` (mesmo padrão do `transportRepository`); conflito de serialização (P2034) é repetido até 3 vezes. Sem mudança de schema.
- `Codigo/Pulso/api/src/services/moedaService.js`: `adicionarFavorita` usa `criarComLimite` (checagem antiga comentada); mantém `400` no limite e `409` na duplicidade; conflito persistente vira `409` "Tente novamente".
- Teste `Codigo/Pulso/api/tests/unit/services/moedaFavoritaLimite.test.js`: duas adições simultâneas com 7 favoritas (só uma passa; sem a correção as duas passam e o total vai a 9), transação Serializable, `409` de duplicidade e retry de P2034.
- Spec PULSO-FEAT-023 atualizada (Scenario 6b).
