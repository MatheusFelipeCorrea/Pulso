---
card_id: "PULSO-TASK-235"
title: "Concluir o BUG-21: usar o fuso do app no resumo do calendário, no Dashboard e nos orçamentos"
status: "Done"
type: "Task"
priority: "Medium"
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

# [TASK] Concluir o BUG-21: usar o fuso do app no resumo do calendário, no Dashboard e nos orçamentos

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-089 · Achado **BUG-21** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`. Continuação da PULSO-TASK-193, que deixou de fora o resumo do calendário, o Dashboard e os orçamentos.

## 🐞 Problema

O resumo do calendário, o Dashboard e os orçamentos ainda calculam o "mês atual", os limites do mês e o "hoje" pelo relógio do servidor (`monthUtils.mesAtualString`/`intervaloDoMes`, `periodoAtual()`, `new Date()` em `diasUteisRestantesNoMes`). No Render o servidor roda em UTC: das 21:00 às 23:59 do último dia do mês em São Paulo, a API já considera o mês seguinte, e transações perto da meia-noite caem no mês/dia vizinho.

## ✅ Critérios de Aceite

- Sem `?mes=`, calendário, Dashboard e orçamentos usam o mês corrente em America/Sao_Paulo (padrão quando não há informação do cliente)
- Limites do mês (resumo do calendário, série/categorias/resumo do Dashboard, gasto por categoria do orçamento) cobrem o mês civil em SP
- "Hoje" e "dias restantes" das sugestões (VR do Dashboard, VT do mês corrente) usam a data em SP
- O formato dos dados gravados (`mesReferencia` dos orçamentos) não muda
- Testes com servidor simulado em UTC na virada do mês (31/03 23:30 em SP = 01/04 02:30 UTC é março)

## 📎 Specs relacionadas

- PULSO-FEAT-032: `Hyperion/.github/plans/specs/PULSO-EPIC-006/PULSO-FEAT-032-calendario-financeiro-visao-mes-e-dia/`
- PULSO-FEAT-006: `Hyperion/.github/plans/specs/PULSO-EPIC-002/PULSO-FEAT-006-backend-agregacao-get-dashboard/`
- PULSO-FEAT-046: `Hyperion/.github/plans/specs/PULSO-EPIC-009/PULSO-FEAT-046-backend-api-de-orcamentos/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit referenciando PULSO-TASK-235

## 📋 Resumo

### ✅ Entregue
- Mecanismo reaproveitado da PULSO-TASK-193: fuso fixo do app (`dateTimezone.TIMEZONE` = America/Sao_Paulo, `todayInTimezone`, `monthRangeInTimezone`). A API não recebe fuso/data do cliente; o padrão é SP.
- `monthUtils`: `mesAtualString()` passa a usar `todayInTimezone()` (afeta todo `?mes=` ausente e o job de alertas de orçamento); novo `intervaloDoMesNoFuso(mesReferencia)`. `mesReferenciaFromQuery`/`intervaloDoMes` não mudaram (o `mesReferencia` gravado segue igual).
- Calendário: `resumo` do mês e do mês anterior com `intervaloDoMesNoFuso`.
- Dashboard: série e gastos por categoria com `intervaloDoMesNoFuso`; série agrupada por `formatDateOnly` (antes `toISOString`, dia em UTC); VT do acumulado consulta `mesAtualString()` em vez de `periodoAtual()`; `diasUteisRestantesNoMes` conta a partir de hoje em SP.
- `transactionRepository.buildWhere`: filtro `periodo` (resumo e últimas transações do Dashboard) usa `monthRangeInTimezone`.
- Orçamentos: `budgetRepository.calcularGastosPorCategoria` com `intervaloDoMesNoFuso`; `transactionService` compara o mês da transação com o mês corrente no mesmo fuso antes de disparar o alerta.
- Código antigo comentado com a referência da task.
- Testes (servidor simulado com `process.env.TZ = 'UTC'`): `tests/unit/utils/monthUtils.test.js`, `tests/unit/utils/resourceBalanceUtils.test.js` (novo), `tests/unit/repositories/transactionRepository.test.js` (novo), `tests/unit/repositories/budgetRepository.test.js`, `tests/unit/services/dashboardService.test.js`, `tests/unit/services/calendarService.test.js`.
- Fora do escopo: `periodUtils.periodoAtual()` do módulo de transporte (VT) e `purchasePlanningService.intervaloDoMes` seguem no fuso do servidor.
