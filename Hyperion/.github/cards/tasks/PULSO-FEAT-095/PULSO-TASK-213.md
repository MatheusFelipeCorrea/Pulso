---
card_id: "PULSO-TASK-213"
title: "Aceitar destino do GeoNames na edição de viagem (BUG-03)"
status: "Done"
type: "Task"
priority: "Highest"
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

# [TASK] Aceitar destino do GeoNames na edição de viagem (BUG-03)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-095 · Achado **BUG-03** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

`editarViagemSchema` não tem `geonameId`/`source`/`region`/`lat`/`lng`/`hubIata`; a edição de viagem com destino do GeoNames responde `400`, inclusive "Vincular meta".

## ✅ Critérios de Aceite

- Schema de edição aceita os mesmos campos de destino da criação
- Teste cobre edição com destino do GeoNames

## 📎 Specs relacionadas

- PULSO-FEAT-024: `Hyperion/.github/plans/specs/PULSO-EPIC-005/PULSO-FEAT-024-backend-api-de-viagens/`
- PULSO-FEAT-027: `Hyperion/.github/plans/specs/PULSO-EPIC-005/PULSO-FEAT-027-frontend-pagina-viagens-e-moedas/`
- PULSO-FEAT-028: `Hyperion/.github/plans/specs/PULSO-EPIC-005/PULSO-FEAT-028-frontend-detalhe-da-viagem/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-213

## 📋 Resumo

### ✅ Entregue
- `Codigo/Pulso/api/src/schemas/viagemSchemas.js`: novo `destinoMetaSchema` compartilhado por `criarViagemSchema` e `editarViagemSchema`; a edição passa a aceitar `source`, `geonameId`, `region`, `lat`, `lng` e `hubIata` (antes eram descartados e o destino caía no ramo de catálogo com `400`).
- Teste `Codigo/Pulso/api/tests/unit/schemas/viagemSchemas.test.js`: compara o `destinoMeta` validado na criação e na edição e executa `editarViagem` com destino do GeoNames após o schema (sem a correção, rejeita com "Destino inválido. Selecione um local da lista.").
- Specs atualizadas: PULSO-FEAT-024 (Scenario 4b), PULSO-FEAT-027 e PULSO-FEAT-028 (divergências e correções registradas).
