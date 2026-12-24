---
card_id: "PULSO-TASK-284"
title: "API: previsão, anomalias, assinaturas e impacto nas metas"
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
  - "Backend"
  - "Regra de Negócio"
---

# [TASK] API: previsão, anomalias, assinaturas e impacto nas metas

> **Contexto:** Sprint-10 · Feature PULSO-FEAT-117.

## 🛠️ Implementação

| Arquivo | Situação | Função |
|---------|----------|--------|
| `api/src/services/insights/insightForecastService.js` | NOVO — CRIAR | `preverFechamento` (ritmo + recorrências pendentes) |
| `api/src/services/insights/insightAnomalyService.js` | NOVO — CRIAR | `detectarAnomalias` e `detectarAssinaturas` (funções puras sobre o contexto agregado) |
| `api/src/services/insights/insightGoalImpactService.js` | NOVO — CRIAR | `calcularImpacto`: ritmo = média dos aportes dos 3 meses (ou valor mensal sugerido se não houver aportes) |
| `api/src/services/insights/insightContextService.js` | MODIFICAR | Expor transações recentes e recorrências pendentes necessárias |
| `api/src/services/insights/insightGenerationService.js` | MODIFICAR | Incluir os blocos `previsao`, `anomalias`, `assinaturas` e `impactoMetas` no painel |
| `api/src/routes/insightRoutes.js` | MODIFICAR | `GET /score?dias=30` devolve a série do `historico_score` |

- A IA só recebe esses blocos já calculados para redigir o texto; nunca calcula

## ✅ Critérios de Aceite

- Testes puros: previsão (início, meio e fim do mês, sem dados), cada tipo de anomalia e seus limites, assinaturas (variação de valor, mês faltando), impacto (sem aportes, meta concluída, sem prazo)

## 📋 Resumo

### ✅ Concluído
- Implementada e testada na Sprint-10 (PR #672)

### ⏳ Pendente
- Nada
