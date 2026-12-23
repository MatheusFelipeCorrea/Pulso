---
card_id: "PULSO-EPIC-013"
title: "Insights Inteligentes"
status: "Backlog"
type: "Epic"
priority: "Highest"
sprint: null
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: "2026-08-26T15:29:33.000Z"
categories:
  - "web"
  - "Backend"
  - "Frontend"
  - "Integração Externa"
  - "Inteligência Artificial"
  - "Regra de Negócio"
  - "Notificações"
---


# [EPIC] Insights Inteligentes

> **Contexto:** Painel personalizado com IA (Gemini) que lê os dados financeiros do próprio usuário e devolve resumo do mês, variação por categoria, score de saúde, projeções (otimista/atual/pessimista), sugestões de economia, alertas (cobertura/metas) e conteúdos educativos (Instagram, YouTube, sites). Cada usuário recebe insights diferentes porque o contexto é só o dele.

**Refs:** RF-044–048 · RF-107–108 · RF-143 · RN-125–128 · RF-014 (Dashboard score)  
**Novos (este épico):** RF-NOVO-I1 conteúdo educativo personalizado · RF-NOVO-I2 chave Gemini dedicada Insights

## 🎯 Objetivos

- Provider Gemini separado do PDF: `GEMINI_API_KEY_INSIGHTS` + `GEMINI_INSIGHTS_MODEL` (mesmo padrão de URL/`generateContent` do `pdfParser`)
- Agregar contexto do usuário (transações, categorias, orçamento, metas, saldos/recursos, VT) — **nunca** dados de outros usuários
- Resumo mensal em linguagem natural (RF-044)
- Variação por categoria vs mês anterior / “você vs você mesmo” (RF-045, RF-143)
- Score de saúde financeira 0–100 + persistência em `HistoricoScore` (RF-048, RN-127); alinhar/enriquecer `calcularSaudeFinanceira` do dashboard
- Projeções 3/6/12 meses em 3 cenários + dias até negativo (RF-107–108, RN-128)
- Sugestões acionáveis (ex.: almoçar em X com gasto menor que a média; reduzir delivery em Y%) (RF-046)
- Alertas: cobertura de gastos (VA/orçamento), meta no prazo / atrasada (RF-047)
- Orientação educativa: perfis/vídeos/artigos de finanças relevantes ao perfil do usuário (RF-NOVO-I1)
- Geração automática fim de mês (job) + regenerar sob demanda com cota (RN-125–126)
- Tela `/insights` (hoje `InDevelopmentPage`)
- Substituir insight “regra fixa” atual (`insightService` / `geradoPor: regras`) por payload real de IA

## 🎭 Telas e fluxos

| Rota | Tela | Fluxos principais |
|------|------|-------------------|
| `/insights` | Insights Inteligentes | Ver painel do mês, regenerar, abrir links educativos, deep-link alertas |

## 🔗 Integrações

| Módulo | Integração |
|--------|------------|
| Gemini | Chave **Insights** distinta de `GEMINI_API_KEY_PDF` |
| Transações / Orçamento / Metas / VT | Fonte do contexto agregado |
| Dashboard | Score/saúde reutilizável ou sincronizado |
| Notificações | `INSIGHT_IA` com `geradoPor: 'gemini'` + link `/insights` |
| Cron | Job mensal (+ opcional score diário RN-127) |

## 🧭 Plano da Fase 4 (atualização de dez/2026)

Decisões tomadas depois da escrita original deste épico. Onde houver conflito com os objetivos acima, **vale esta seção**:

- **Provider via `aiProviderRouter`** (D-009, RNF-020), compartilhado com o Chatbot (PULSO-EPIC-015): pool de chaves Gemini com rodízio (`GEMINI_API_KEYS`) e fallback automático para OpenRouter (`OPENROUTER_API_KEY`, `OPENROUTER_MODEL=openrouter/free`) em `429`, timeout ou `5xx`. Isso **substitui** o provider isolado com `GEMINI_API_KEY_INSIGHTS` e `GEMINI_INSIGHTS_MODEL` da PULSO-FEAT-070. As variáveis de Insights podem continuar como override opcional do modelo.
- **A chave do PDF continua separada** (`GEMINI_API_KEY_PDF`) e não entra no pool.
- **Ordem:** roteador primeiro, depois este épico, depois o Chatbot.
- **Geração mensal** passa pela fila `ai-insights`, cujo consumidor já existe como stub (PULSO-FEAT-079, Sprint-8). Sem broker, roda local pelo mesmo fallback `publishOrRun`.
- **Tela `/insights`:** hoje renderiza `InDevelopmentPage`. Já existem os **arquivos vazios** (0 bytes) `pages/Insights.jsx`, `hooks/useInsights.js`, `services/insightService.js`, `store/slices/insightSlice.js` e as pastas de componentes em `components/features/insights/` (`MonthlySummary`, `CategoryComparison`, `HealthScoreCard`, `PredictiveAlerts`, `SuggestionsList`). Usar esses nomes como ponto de partida e trocar a rota no `App.jsx`.
- **Notificação em tempo real:** o `INSIGHT_IA` entra pelo `criarNotificacao`, que já publica o evento e entrega pelo Socket.IO (Sprint-8).
- **Pendência da PULSO-FEAT-070:** reescrever os critérios de aceite para o roteador antes de implementar.

## 🚫 Fora de escopo

- **Chatbot** (RF-049–053, RN-121–124/129–130) — épico separado: **PULSO-EPIC-015**
- Revisão semanal guiada (RF-144) — evolução futura

## 🔗 Sub-issues

- PULSO-FEAT-070
- PULSO-FEAT-071
- PULSO-FEAT-072
- PULSO-FEAT-073
- PULSO-FEAT-074
- PULSO-FEAT-075
- PULSO-FEAT-076

## 📋 Resumo

### ✅ Concluído
- Escopo RF-044–048 / 107–108 / 143 + RF-NOVO-I1/I2 mapeado
- Hierarquia Epic → 7 Features → 12 Tasks definida
- Padrão Gemini PDF documentado como referência de implementação

### ⏳ Pendente
- Implementar provider, agregação, geração, API, job e UI
