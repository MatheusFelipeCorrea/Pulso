---
card_id: "PULSO-TASK-228"
title: "Corrigir dados fora do domínio nos testes (TST-03)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-099"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "QA / Testes"
---

# [TASK] Corrigir dados fora do domínio nos testes (TST-03)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-099 · Achado **TST-03** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Testes usam `DOIS_DIAS`, `A_RECEBER`/`A_PAGAR`, `TECNOLOGIA` e payload de orçamento fora do contrato.

## ✅ Critérios de Aceite

- Testes usam valores reais dos enums e do contrato da API

## 📎 Specs relacionadas

- PULSO-FEAT-033: `Hyperion/.github/plans/specs/PULSO-EPIC-006/PULSO-FEAT-033-jobs-alertas-e-recorrencia/`
- PULSO-FEAT-035: `Hyperion/.github/plans/specs/PULSO-EPIC-006/PULSO-FEAT-035-qa-testes-de-lembretes/`
- PULSO-FEAT-050: `Hyperion/.github/plans/specs/PULSO-EPIC-009/PULSO-FEAT-050-frontend-edicao-de-limites-e-estilos/`
- PULSO-FEAT-057: `Hyperion/.github/plans/specs/PULSO-EPIC-010/PULSO-FEAT-057-qa-testes-de-planejamento-de-compra/`
- PULSO-FEAT-069: `Hyperion/.github/plans/specs/PULSO-EPIC-012/PULSO-FEAT-069-qa-testes-de-dividas/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-228

## 📋 Resumo

### ✅ Entregue
- **Lembretes (PULSO-FEAT-033/035):** `reminderAlertService.test.js` trocou `DOIS_DIAS` pelos cinco valores do enum `AntecedenciaLembrete` (`NO_DIA` a `UMA_SEMANA`, 0/1/3/5/7 dias), ganhou caso próprio para o fallback de 1 dia e um teste do lembrete já notificado (não duplica).
- **Dívidas (PULSO-FEAT-069):** `debtMapper.test.js` usa `ME_DEVEM`/`EU_DEVO` (enum `DirecaoDivida`) no lugar de `A_RECEBER`/`A_PAGAR`.
- **Compras (PULSO-FEAT-057):** `itemBase` de `purchasePlanningService.test.js` usa `ELETRONICOS` (o `TECNOLOGIA` foi fundido pela migration `20260707220214`).
- **Orçamento (PULSO-FEAT-050/051):** `web/tests/unit/services/budgetService.test.js` envia o payload dos schemas Zod da API (`limiteValor`, `rolloverAtivo`, meses `YYYY-MM-01`) e confere que campos extras não vão no corpo.
- Só testes alterados; nenhum código de produção mudou. Specs atualizadas.
