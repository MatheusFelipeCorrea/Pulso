---
card_id: "PULSO-TASK-206"
title: "Corrigir o alerta de impacto da compra (RN-091) (PRD-02)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-093"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [TASK] Corrigir o alerta de impacto da compra (RN-091) (PRD-02)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-093 · Achado **PRD-02** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O alerta global aparece a partir de 20% (regra: acima de 30%) e usa a média por item, não o total.

## ✅ Critérios de Aceite

- Alerta acima de 30% do comprometimento total
- Teste cobre a fronteira

## 📎 Specs relacionadas

- PULSO-FEAT-053: `Hyperion/.github/plans/specs/PULSO-EPIC-010/PULSO-FEAT-053-calculos-sobra-tempo-e-parcelas/`
- PULSO-FEAT-056: `Hyperion/.github/plans/specs/PULSO-EPIC-010/PULSO-FEAT-056-frontend-pagina-e-componentes/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-206

## 📋 Resumo

### ✅ Entregue
- `Codigo/Pulso/api/src/services/purchasePlanningService.js`: `montarResumo` passou a calcular e retornar `totalImpactoRenda` a partir da soma das parcelas simuladas sobre a renda mensal (preservando `mediaImpactoRenda` para compatibilidade e resumo lateral).
- `Codigo/Pulso/web/src/utils/purchasePlanningUtils.js`, `PurchasePlanningPage.jsx` e `PurchasePlanningAlert.jsx`: `shouldShowImpactAlert` ajustado para disparar somente acima de `30%` usando `totalImpactoRenda` (RN-091).
- `Codigo/Pulso/api/tests/unit/services/purchasePlanningService.test.js` e `Codigo/Pulso/web/tests/unit/utils/purchasePlanningUtils.test.js`: testes cobrindo soma de parcelas simuladas e a fronteira de `30%` vs `30,1%`.
- Specs `PULSO-FEAT-053` e `PULSO-FEAT-056` atualizadas.
