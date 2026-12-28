---
card_id: "PULSO-TASK-285"
title: "UI: previsão, anomalias, assinaturas, impacto, seletor de mês e evolução do score"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-FEAT-117"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] UI: previsão, anomalias, assinaturas, impacto, seletor de mês e evolução do score

> **Contexto:** Sprint-10 · Feature PULSO-FEAT-117.

## 🛠️ Implementação

| Arquivo | Situação | Função |
|---------|----------|--------|
| `web/src/components/features/insights/ForecastCard.jsx` | NOVO — CRIAR | Previsão de fechamento do mês |
| `web/src/components/features/insights/AnomaliesCard.jsx` | NOVO — CRIAR | Anomalias e assinaturas recorrentes |
| `web/src/components/features/insights/GoalImpactCard.jsx` | NOVO — CRIAR | Impacto nas metas |
| `web/src/components/features/insights/ScoreHistoryChart.jsx` | NOVO — CRIAR | Evolução do score em 30 dias |
| `web/src/components/features/insights/HealthScoreCard/HealthScoreCard.jsx` | MODIFICAR | Integra a evolução do score ao gauge |
| `web/src/pages/Insights.jsx` | MODIFICAR | Seletor de mês (`MonthPicker` do design system) e novas seções |

- Usar `TruncatedText`, `Tooltip` simples e `SegmentedControl` do design system; nada de `title=` nativo

## ✅ Critérios de Aceite

- Testes: troca de mês, mês fechado em leitura, estados vazios e gráfico com poucos pontos

## 📋 Resumo

### ✅ Concluído
- Implementada e testada na Sprint-10 (PR #672)

### ⏳ Pendente
- Nada
