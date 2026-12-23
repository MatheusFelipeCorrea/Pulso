---
card_id: "PULSO-TASK-245"
title: "Blocos: comparativo, receitas x despesas e gastos por recurso"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-101"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Blocos: comparativo, receitas x despesas e gastos por recurso

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-101. Blocos 1 e 2 do protótipo.

## 🛠️ Implementação

### `web/src/components/features/reports/ReportComparisonCards.jsx` (NOVO — CRIAR)
- 3 cards (Receitas verde, Despesas vermelho, Saldo roxo) com ícone, valor, variação com seta e "vs período anterior"; tooltip (ⓘ) explicando com qual período compara

### `web/src/components/features/reports/MonthComparisonChart/MonthComparisonChart.jsx` (EXISTENTE, vazio — MODIFICAR)
Seguir padrão de: `web/src/components/features/dashboard/DashboardIncomeExpenseChart.jsx` (Recharts + tooltip customizado)
- Barras agrupadas Receitas x Despesas por mês, eixo em R$ abreviado

### `web/src/components/features/reports/ReportResourceChart.jsx` (NOVO — CRIAR)
- Barras horizontais Dinheiro, VA, VR, VT, Poupança com valor e % à direita; cores dos badges de recurso existentes

## ✅ Critérios de Aceite

- Variação `null` mostra "novo" em vez de %
- Tooltips dos gráficos com o estilo padrão (tokens `--ds-color-tooltip-*`)
- Testes de renderização com dados e sem dados

## 📋 Resumo

### ✅ Concluído
- `ReportComparisonCards` (variação em % para receitas e despesas, em R$ para o saldo; "Novo" quando não há base), `MonthComparisonChart` (mês escolhido em destaque, totais no topo, tooltip com saldo) e `ReportResourceChart` (recursos ordenados, "Sem gastos" quando zerado)
- Poupança ganhou o token `--ds-resource-poupanca` (claro e escuro)

### ⏳ Pendente
- Nada
