---
card_id: "PULSO-TASK-176"
title: "Restringir links das observações de viagem a http(s) (SEC-13)"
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

# [TASK] Restringir links das observações de viagem a http(s) (SEC-13)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-085 · Achado **SEC-13** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

`linkUrl` aceita qualquer esquema, inclusive `javascript:`.

## ✅ Critérios de Aceite

- Schema aceita só `http` e `https`
- Teste cobre esquema inválido

## 📎 Specs relacionadas

- PULSO-FEAT-025: `Hyperion/.github/plans/specs/PULSO-EPIC-005/PULSO-FEAT-025-pretensoes-e-observacoes-de-viagem/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-176

## 📋 Resumo

### ✅ Entregue
- API: `Codigo/Pulso/api/src/utils/httpUrl.js` (`isHttpUrl`); `viagemSchemas.js` usa um `linkUrlSchema` compartilhado (criação e edição) que só aceita `http(s)`, `""` ou `null`; `viagemService.js` repete a checagem ao criar/editar observação (antes só `new URL`).
- Web: `Codigo/Pulso/web/src/utils/safeExternalUrl.js`; `TripObservationFormModal` recusa outros esquemas; `TripDetailObservationsSection` só renderiza o `<a>` para links http(s) (dados antigos gravados com `javascript:` deixam de virar link).
- Testes: `Codigo/Pulso/api/tests/unit/schemas/viagemObservacaoLink.test.js` e `Codigo/Pulso/web/tests/unit/utils/safeExternalUrl.test.jsx`.
- Spec PULSO-FEAT-025 atualizada (Scenario 6b).
