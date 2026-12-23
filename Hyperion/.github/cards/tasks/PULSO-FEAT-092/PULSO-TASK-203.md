---
card_id: "PULSO-TASK-203"
title: "Corrigir alertas e edição de limites do orçamento (BUG-20)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-092"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Frontend"
  - "Notificações"
---

# [TASK] Corrigir alertas e edição de limites do orçamento (BUG-20)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-092 · Achado **BUG-20** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Percentual arredondado faz 79,96% gerar alerta de 80%; os dois tipos de alerta usam a mesma mensagem; erro ao salvar no modal vira promise não tratada; o limite editado já inclui o rollover herdado.

## ✅ Critérios de Aceite

- Alerta usa o percentual sem arredondar
- Mensagens distintas para 80% e 100%
- Modal trata o erro
- Limite editado separa base e sobra herdada
- Testes cobrem a fronteira de 80%

## 📎 Specs relacionadas

- PULSO-FEAT-047: `Hyperion/.github/plans/specs/PULSO-EPIC-009/PULSO-FEAT-047-rollover-e-status-por-categoria/`
- PULSO-FEAT-048: `Hyperion/.github/plans/specs/PULSO-EPIC-009/PULSO-FEAT-048-alertas-80-100-e-jobs/`
- PULSO-FEAT-050: `Hyperion/.github/plans/specs/PULSO-EPIC-009/PULSO-FEAT-050-frontend-edicao-de-limites-e-estilos/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-203

## 📋 Resumo

### ✅ Entregue
- `Codigo/Pulso/api/src/services/budgetService.js`: `verificarLimitesUsuarioENotificar` compara o percentual exato (gasto ÷ limite × 100) com 80/100 — 79,96% não alerta e 99,98% é alerta de 80%; mensagens distintas ("Restam … no mês." no alerta de 80%, "… ultrapassou em … o limite de …" no estouro). Regras antigas comentadas.
- `Codigo/Pulso/web/src/components/features/budget/BudgetEditModal.jsx`: o campo edita só a base (limite armazenado − sobra herdada), a dica mostra a sobra e o total no mês, e o payload envia base + sobra (o `limiteValor` armazenado continua sendo o total do mês); `handleSalvar` trata a rejeição e o modal continua aberto (o toast de erro segue na `BudgetPage`).
- Testes: `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` (fronteira 79,96 / 80 / 99,98 / estouro e mensagens) e `Codigo/Pulso/web/tests/unit/components/budgetEditModal.test.jsx` (base × sobra, payload, erro tratado).
- Specs PULSO-FEAT-047, 048 e 050 atualizadas.
- Observação: a exibição do `percentualUsado` continua arredondada a 1 casa; os metadados da notificação mantêm `Math.round` (não afetam a deduplicação).
