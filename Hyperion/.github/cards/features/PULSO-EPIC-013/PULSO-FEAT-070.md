---
card_id: "PULSO-FEAT-070"
title: "Roteador de IA (aiProviderRouter) e configuração"
status: "Done"
type: "Feature"
priority: "Highest"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-EPIC-013"
due_date: null
board_sync_at: "2026-08-26T15:30:42.000Z"
categories:
  - "Backend"
  - "Integração Externa"
  - "Inteligência Artificial"
---


# [FEATURE] Roteador de IA (aiProviderRouter) e configuração

> **Contexto:** Base compartilhada da Fase 4 (decisão D-009, RNF-020), usada por Insights (este épico) e pelo Chatbot (PULSO-EPIC-015). Substitui o provider isolado com `GEMINI_API_KEY_INSIGHTS` previsto na versão de ago/2026 deste card.

## 📝 Descrição

Como sistema, eu quero um único ponto de acesso à IA que troque de chave e de provedor sozinho quando um deles falhar, para que Insights e Chatbot continuem funcionando no plano gratuito.

## ✅ Critérios de Aceite

| Variável | Papel |
|----------|-------|
| `GEMINI_API_KEYS` | Pool de chaves Gemini separadas por vírgula (rodízio) |
| `GEMINI_AI_MODEL` | Modelo do pool (padrão `gemini-3.1-flash-lite`, o mesmo do PDF) |
| `OPENROUTER_API_KEY` / `OPENROUTER_MODEL` | Fallback compatível com OpenAI (padrão `openrouter/free`) |
| `AI_TIMEOUT_MS` | Tempo máximo por chamada (padrão 20 s) |

- `gerar({ sistema, mensagens, json, temperatura })` devolve `{ texto, provedor, modelo }`
- Rodízio entre as chaves do pool; chave que recebe `429` descansa 60 s
- `429`, `5xx`, timeout, `401` ou `403` → tenta a próxima chave e depois o OpenRouter
- Sem nenhuma chave → `503` "Assistente de IA indisponível…"; todos falharam → `503` "IA temporariamente indisponível…"
- Chaves nunca aparecem em log nem em mensagem de erro; vão por header
- Contadores de uso por provedor (sucesso e falha) para medir a cota
- **Não** usa `GEMINI_API_KEY_PDF`: o PDF segue com chave própria

## 🔗 Sub-issues

- PULSO-TASK-141

## 📋 Resumo

### ✅ Concluído
- Roteador `aiProviderRouter`: pool Gemini com rodízio, fallback para OpenRouter em 429, timeout ou 5xx e 503 claro quando não há chave
- Entregue na Sprint-10 (PR #672), com testes de API e Web e verificação manual no navegador
- Spec: `Hyperion/.github/plans/specs/PULSO-EPIC-013/`

### ⏳ Pendente
- Nada
