---
card_id: "PULSO-TASK-286"
title: "Job semanal de resumo e notificação"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-FEAT-118"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Notificações"
---

# [TASK] Job semanal de resumo e notificação

> **Contexto:** Sprint-10 · Feature PULSO-FEAT-118.

## 🛠️ Implementação

| Arquivo | Situação | Função |
|---------|----------|--------|
| `api/src/messaging/queues.js` | MODIFICAR | Fila do job `insights-weekly` |
| `api/src/jobs/registry.js` | MODIFICAR | Job `insights-weekly`, cron `0 8 * * 1`, fuso de São Paulo |
| `api/src/services/insights/insightWeeklyService.js` | NOVO — CRIAR | `montarResumoSemanal(usuarioId, hoje)` e envio idempotente por semana |
| `api/src/messaging/consumers/aiInsightsConsumer.js` | MODIFICAR | Trata também o evento semanal |

- Notificação `INSIGHT_IA` com `metadados.periodo = "semanal"` e a data da segunda-feira; antes de criar, confere se já existe uma da mesma semana
- Cada usuário é processado isolado: erro em um não derruba o lote

## ✅ Critérios de Aceite

- Testes: usuário com e sem movimento, idempotência, erro isolado por usuário, texto sem dados de outros usuários

## 📋 Resumo

### ✅ Concluído
- Implementada e testada na Sprint-10 (PR #672)

### ⏳ Pendente
- Nada
