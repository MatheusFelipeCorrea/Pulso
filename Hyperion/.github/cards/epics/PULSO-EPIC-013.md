---
card_id: "PULSO-EPIC-013"
title: "Insights Inteligentes"
status: "Backlog"
type: "Epic"
priority: "Highest"
sprint: "Sprint-10"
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

**Refs:** RF-044–048 · RF-107–108 · RF-143 · RF-223–227 · RN-125–128 · RN-185–187 · RF-014 (Dashboard score)  

> **Revisão dez/2026:** Entram explicação, avaliação e avisos na hora (RF-408–411). O resumo semanal (RF-227) será removido.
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
- **Pendência da PULSO-FEAT-070:** reescrever os critérios de aceite para o roteador antes de implementar. *(Feito em 24/12/2026.)*

## 🧭 Decisões do PO (24/12/2026)

Valem sobre os objetivos e as features abaixo quando houver conflito:

| Tema | Decisão |
|------|---------|
| Escopo da Fase 4 | Roteador + este épico + Chatbot (PULSO-EPIC-015) + quick-add. Perfil/Configurações, Onboarding e RF-159 ficam fora |
| Regenerar (RN-126) | **Sem limite mensal.** Só um freio anti-repetição de 5 regenerações por minuto. A coluna `regeneracoesNoMes` deixa de existir |
| Geração (RN-125) | Job no dia 1 (06:00, São Paulo) gera o mês que fechou para quem teve movimento, pela fila `event.ai-insights`. O mês corrente é gerado no primeiro acesso à tela e pelo botão Regenerar. O disparo ao lançar transação (`tentarGerarInsightAposTransacao`) é desligado (comentado) |
| Conteúdo educativo (RF-NOVO-I1) | Sai do painel e vai para o **chat, só sob pedido** (PULSO-FEAT-110, RF-215, RN-179). O painel ganha um atalho "Pedir conteúdos ao assistente" |
| IA fora do ar | O painel nunca quebra: números são sempre determinísticos e os textos caem para regras (`geradoPor: "regras"`, RN-182) |
| Score (RN-127) | Recalculado todo dia por job e gravado em `historico_score` (um registro por dia) |
| Ampliação (24/12/2026) | Entram: **sugestões acionáveis** ("Aplicar sugestão" cria orçamento, meta ou lembrete com confirmação, PULSO-FEAT-116), **previsão de fechamento**, **anomalias e assinaturas**, **impacto nas metas**, **seletor de mês + evolução do score em 30 dias** (PULSO-FEAT-117) e **resumo semanal por notificação** (PULSO-FEAT-118) |
| Selo da IA | Texto genérico "Gerado com IA" ou "Gerado por regras" (o provedor pode ser Gemini ou OpenRouter). Sem link com a gamificação |

## 🚫 Fora de escopo

- **Chatbot** (RF-049–053, RN-121–124/129–130) — épico separado: **PULSO-EPIC-015**

## 🎨 Protótipo

- Insights: `telas/Insights.dc.html`
- Por que esse numero: `telas/PorQue.dc.html`
- Insights, com alguns escondidos: `telas/AsEsc.dc.html`
- A retrospectiva: `telas/Retro.dc.html`
- Seu 2026, Abertura: `telas/AsR0.dc.html`
- Seu 2026, Pra compartilhar: `telas/AsR8.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

**Decisões do protótipo (30/12/2026)**

- Os números são sempre somados pelo sistema; a IA só explica

## 🔗 Sub-issues

- PULSO-FEAT-070
- PULSO-FEAT-071
- PULSO-FEAT-072
- PULSO-FEAT-073
- PULSO-FEAT-074
- PULSO-FEAT-075
- PULSO-FEAT-076
- PULSO-FEAT-116
- PULSO-FEAT-117
- PULSO-FEAT-118
- PULSO-FEAT-175
- PULSO-FEAT-176
- PULSO-FEAT-277

## 📋 Resumo

### ✅ Concluído
- Escopo RF-044–048 / 107–108 / 143 + RF-NOVO-I1/I2 mapeado
- Hierarquia Epic → 7 Features → 12 Tasks definida
- Padrão Gemini PDF documentado como referência de implementação

- Decisões do PO de 24/12/2026 registradas; PULSO-FEAT-070 reescrita para o `aiProviderRouter`
- Ampliado em 24/12/2026 com mais 3 features e 5 tasks (RF-223–227, RN-185–187)

### ⏳ Pendente
- Codar o que o protótipo aprovado em 30/12/2026 trouxe (features em Backlog)
- Entrega da Sprint-10 concluída; o card de acompanhamento das fases que faltam é o PULSO-EPIC-017
