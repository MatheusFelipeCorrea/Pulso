---
card_id: "PULSO-EPIC-015"
title: "Chatbot Financeiro"
status: "Backlog"
type: "Epic"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Inteligência Artificial"
  - "Regra de Negócio"
---

# [EPIC] Chatbot Financeiro

> **Contexto:** Assistente de chat que responde perguntas em linguagem natural sobre as finanças do próprio usuário (transações, saldos, metas e categorias) e permite o lançamento rápido de transações por texto livre. Este épico foi separado do EPIC-013 (Insights), que já o citava como "épico separado" sem card. Faz parte da **Fase 4** do plano de dez/2026.

**Refs:** RF-049–053 · RF-139 (quick-add) · RN-121–124 · RN-129–130 · RNF-020 · decisão D-009

## 🎯 Objetivos

- Chat acessível pela interface web, com histórico da conversa na sessão (RF-049, RF-053, RN-130)
- Perguntas em linguagem natural sobre transações, saldos, metas e categorias (RF-050)
- Respostas contextualizadas **só** com os dados do próprio usuário, nunca de outros usuários nem de grupos (RF-051, RN-123, RN-124)
- Recusar assuntos fora de finanças com a frase "Só posso te ajudar com assuntos financeiros 💜" (RF-052, RN-121, RN-122)
- Rate limit de 20 mensagens por minuto por usuário (RN-129)
- Histórico mantido por sessão: limpa ao deslogar ou após 24 h (RN-130)
- Quick-add de transação por texto livre, ex.: "gastei 45 reais no almoço" (RF-139, desbloqueia a PULSO-FEAT-011 do EPIC-002)

## 🧭 Plano da Fase 4 (decisões já tomadas)

Este épico e o EPIC-013 (Insights) compartilham a mesma base de IA. A implementação do roteador vem **antes** dos dois épicos:

1. **`aiProviderRouter` compartilhado** (decisão D-009, RNF-020), em módulo único usado por Chatbot e Insights:
   - Primário: **pool de chaves Gemini** com rodízio (`GEMINI_API_KEYS=chave_1,chave_2`).
   - Fallback automático: **OpenRouter** (`OPENROUTER_API_KEY`, `OPENROUTER_MODEL=openrouter/free`), acionado em `429`, timeout ou `5xx`.
   - Groq foi descartado em 22/12/2026 por falha no login da conta.
   - Sem nenhuma chave disponível: `503` com mensagem clara, no mesmo padrão do parser de PDF.
2. **Chaves separadas por fluxo:** o PDF segue com `GEMINI_API_KEY_PDF`. Chatbot e Insights usam o pool novo, sem reutilizar a chave do PDF.
3. **Filas:** o consumidor `ai-insights` já existe como stub (FEAT-079). A geração mensal de insights passa por ele.
4. **Ordem sugerida:** roteador → EPIC-013 (Insights, tela `/insights`) → EPIC-015 (Chatbot) → quick-add (RF-139).
5. **Pontos de atenção:**
   - O prompt do chatbot recebe só dados do usuário autenticado (RN-123/124). Testar o vazamento entre usuários.
   - O front já tem **arquivos vazios** (0 bytes) em `components/features/chatbot/` (`ChatWindow`, `ChatMessage`, `ChatInput`), `hooks/useChatbot.js` e `services/chatbotService.js`. Servem de ponto de partida para os nomes; a rota do chat ainda não existe.
   - Cota gratuita é limitada: cachear respostas quando possível e medir uso por provedor.

## 🎭 Telas e fluxos

| Rota / Componente | Tela | Fluxos principais |
|-------------------|------|-------------------|
| Painel do chatbot | Chat financeiro | Perguntar, ver histórico da sessão, limpar conversa |
| FAB do Dashboard | Quick-add | Abrir o chat focado em lançar transação por texto livre |

## 🔗 Integrações

| Módulo | Integração |
|--------|------------|
| `aiProviderRouter` | Gemini (pool de chaves) com fallback OpenRouter |
| Transações / Metas / Orçamento | Fonte do contexto do usuário |
| Dashboard (EPIC-002) | FAB de quick-add (PULSO-FEAT-011) |
| Insights (EPIC-013) | Reutiliza o roteador e a agregação de contexto |

## 🚫 Fora de escopo

- Insights e relatórios automáticos (EPIC-013)
- Chatbot por WhatsApp ou Telegram (módulo 22, Fase 5)
- Memória de longo prazo entre sessões

## 🔗 Sub-issues

- A definir no `/refine` (features: roteador de IA, API do chat com contexto e limites, interface do chat, quick-add, QA)

## 📋 Resumo

### ✅ Concluído
- Requisitos RF-049–053 e regras RN-121–124/129–130 já documentados
- Decisão do roteador de IA registrada (D-009)

### ⏳ Pendente
- Refinar em features e tasks, depois implementar na Fase 4
