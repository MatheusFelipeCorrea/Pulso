---
card_id: "PULSO-TASK-247"
title: "Blocos: métricas rápidas e análise por categoria"
status: "Backlog"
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

# [TASK] Blocos: métricas rápidas e análise por categoria

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-101. Blocos 5 e 6 do protótipo.

## 🛠️ Implementação

### `web/src/components/features/reports/ReportQuickMetrics.jsx` (NOVO — CRIAR)
- 3 cards: "Média diária" (R$ X/dia), "Dia mais caro" (Dia 5 — R$ 1.456), "Categoria que mais cresceu" (Alimentação +12%) com texto de apoio

### `web/src/components/features/reports/ReportCategoryAnalysis.jsx` (NOVO — CRIAR)
- Select com `categoriasDisponiveis` (ícone + cor), padrão = categoria com maior gasto
- Barras mensais na cor da categoria + total, média mensal e variação
- Busca `GET /api/reports/categorias/:id` ao trocar a categoria (cancela a anterior)

### `web/src/components/features/reports/CategoryPieChart/` (EXISTENTE, vazio — APAGAR)
- Pizza descartada pelo PO (RF-068 reescrito)

## ✅ Critérios de Aceite

- Sem categorias com gasto: estado vazio no bloco 6
- Métrica sem valor (`null`) mostra texto amigável
- Testes dos dois componentes

## 📋 Resumo

### ⏳ Pendente
- Tudo
