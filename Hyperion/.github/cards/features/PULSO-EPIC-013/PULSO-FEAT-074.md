---
card_id: "PULSO-FEAT-074"
title: "API, cache, job e regenerar"
status: "Backlog"
type: "Feature"
priority: "Highest"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-EPIC-013"
due_date: null
board_sync_at: "2026-08-26T15:30:46.000Z"
categories:
  - "Backend"
  - "Regra de Negócio"
  - "Notificações"
---


# [FEATURE] API, cache, job e regenerar

> **Contexto:** Expor insights via HTTP, controlar custo e disparar geração mensal.

**Refs:** RN-125 · RN-126

## 📝 Descrição

Endpoints autenticados, cache mensal, regeneração com cota e job de fim de mês.

## ✅ Critérios de Aceite

| Método | Rota | Comportamento |
|--------|------|---------------|
| GET | `/insights` | Retorna snapshot do mês (`?mes=YYYY-MM`); se ausente, gera ou 404 conforme política |
| GET | `/insights/score` | Score atual + histórico recente |
| POST | `/insights/regenerar` | Força nova geração (cota N/mês); invalida cache |

- Auto: job mensal (RN-125) independente de registrar transação
- Regenerar: permitido sob demanda com limite (ex.: 3/mês) — **não** bloquear após 1 geração automática (corrige `jaGerouInsightNoMes` atual)
- Notificação `INSIGHT_IA` com `geradoPor: 'gemini'`, `linkAcao: '/insights'`
- Sem chave Insights → endpoints degradam com 503 (ou fallback só score/regras, documentado)
- Substituir/encurtar efeito colateral em `transactionService` (não depender só dele)

## 🔗 Sub-issues

- PULSO-TASK-148
- PULSO-TASK-149

## 📋 Resumo

### ✅ Concluído
- Contratos HTTP e política de cota definidos

### ⏳ Pendente
- PULSO-TASK-148–149 — API e job

### ⚠️ Atualização da Fase 4 (24/12/2026)
- **Regenerar sem limite mensal** (decisão do PO): só um freio de 5 regenerações por minuto por usuário (`429`)
- `GET /insights` gera na hora quando ainda não há painel do mês
- Job mensal (dia 1, 06:00 São Paulo) publica um evento por usuário na fila `event.ai-insights`; job diário grava o score (RN-127)
- Sem IA: o painel sai por regras (nunca `503` na tela)
