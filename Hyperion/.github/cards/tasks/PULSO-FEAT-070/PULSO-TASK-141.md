---
card_id: "PULSO-TASK-141"
title: "Backend — aiProviderRouter, env e testes"
status: "Done"
type: "Task"
priority: "Highest"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-FEAT-070"
due_date: null
board_sync_at: "2026-08-26T15:29:05.000Z"
categories:
  - "Backend"
  - "Integração Externa"
  - "Inteligência Artificial"
---


# [TASK] Backend — aiProviderRouter, env e testes

> **Contexto:** Sprint-10 · Feature PULSO-FEAT-070. Reescrita em 24/12/2026: o provider isolado de Insights virou o roteador compartilhado.

## 🛠️ Implementação

| Arquivo | Situação | Função |
|---------|----------|--------|
| `api/src/config/env.js` | EXISTENTE — MODIFICAR | `GEMINI_AI_MODEL`, `AI_TIMEOUT_MS`, `YOUTUBE_API_KEY` (as de pool e OpenRouter já existem) |
| `api/.env.example` | EXISTENTE — MODIFICAR | Seção "IA com fallback" descomentada e documentada |
| `api/src/services/ai/aiProviderRouter.js` | NOVO — CRIAR | `gerar`, `estaConfigurado`, `obterEstatisticas` |
| `api/src/services/ai/geminiClient.js` | NOVO — CRIAR | `generateContent` com `x-goog-api-key`, `systemInstruction` e JSON |
| `api/src/services/ai/openRouterClient.js` | NOVO — CRIAR | `chat/completions` com `Authorization: Bearer` |
| `api/src/services/ai/aiJson.js` | NOVO — CRIAR | Extrai JSON da resposta (aceita bloco cercado) |

## ✅ Critérios de Aceite

- Testes com `fetch` mockado: rodízio, descanso após 429, fallback para OpenRouter, 503 sem chave, 503 quando todos falham, chave redigida, timeout

## 📋 Resumo

### ✅ Concluído
- Implementada e testada na Sprint-10 (PR #672)

### ⏳ Pendente
- Nada
