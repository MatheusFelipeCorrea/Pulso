---
card_id: "PULSO-TASK-219"
title: "Mostrar no Dashboard o saldo do mês consultado (RF-007) (PRD-08)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-096"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Regra de Negócio"
---

# [TASK] Mostrar no Dashboard o saldo do mês consultado (RF-007) (PRD-08)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-096 · Achado **PRD-08** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Saldo total e recursos são acumulados de todas as transações, não do mês; o VT dos recursos pode não bater com o total.

## ✅ Critérios de Aceite

- Saldo segue o RF-007, ou o rótulo deixa claro que é acumulado
- VT consistente entre total e recursos
- Teste cobre `dashboardService`

## 📎 Specs relacionadas

- PULSO-FEAT-006: `Hyperion/.github/plans/specs/PULSO-EPIC-002/PULSO-FEAT-006-backend-agregacao-get-dashboard/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-219

## 📋 Resumo

### ✅ Entregue
- Decisão do dono: o Dashboard mostra o **saldo do mês consultado** (RF-007).
- `dashboardService.obterDashboard`: `saldoTotal` e `recursos` passam a ser receitas − despesas (e transferências) do mês consultado por recurso, sem ajustes de importação; o VT vem das transações do mês e `saldoTotal` é a soma dos recursos (sempre bate). A variação compara com o saldo do mês anterior.
- Compatibilidade: o saldo acumulado antigo continua no payload em `saldoAcumulado` e `recursosAcumulados` (VT de `transportService`); saúde financeira não dependia do acumulado e não mudou.
- Web (`DashboardBalanceSection`): título "Saldo do mês" com a descrição "Receitas − despesas do mês consultado"; cards de recurso com legenda "No mês".
- Testes: `api/tests/unit/services/dashboardService.test.js` (5 cenários de `obterDashboard`) e `web/tests/unit/components/dashboardBalanceSection.test.jsx`.
