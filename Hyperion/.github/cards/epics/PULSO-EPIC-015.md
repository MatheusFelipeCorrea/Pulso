---
card_id: "PULSO-EPIC-015"
title: "Chatbot Financeiro"
status: "In Progress"
type: "Epic"
priority: "High"
sprint: "Sprint-10"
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
  - "Cibersegurança"
---

# [EPIC] Chatbot Financeiro

> **Contexto:** Assistente de chat do Pulso para **consultas rápidas** sobre as finanças do próprio usuário e **lançamentos rápidos** de transações por texto livre. Também sugere **vídeos do YouTube e materiais de educação financeira** escolhidos a partir dos gastos e movimentações da pessoa, **só quando ela pedir**. Não pode vazar dados de outros usuários nem falar de assuntos fora de finanças. Faz parte da **Fase 4** do plano de dez/2026 e usa o mesmo `aiProviderRouter` do EPIC-013 (Insights).

**Refs:** RF-049–053 · RF-139 (quick-add) · RF-215 (conteúdos sob pedido) · RF-216 (lançamento com prévia) · RN-121–124 · RN-129–130 · RN-179–182 · RNF-020 · decisão D-009

## 🧭 Decisões do PO (24/12/2026)

| Tema | Decisão |
|------|---------|
| Escopo da Fase 4 | Só a parte de IA: roteador + Insights (EPIC-013) + Chatbot (este épico) + quick-add do Dashboard. Perfil/Configurações, Onboarding e RF-159 ficam fora |
| Lançamento rápido | O chat mostra uma **prévia** (tipo, valor, descrição, categoria, recurso e data) e só grava quando o usuário clica **Confirmar** |
| Conteúdos | **YouTube Data API** (vídeos reais, `YOUTUBE_API_KEY`) com fallback para link de busca do YouTube quando não houver chave ou cota. A IA nunca inventa URL |
| Histórico | Tabela `mensagens_chat`: limpa no logout e por job após 24 h (RN-130) |
| Fora do escopo | Frase fixa "Só posso te ajudar com assuntos financeiros 💜" (RN-122), escrita pelo servidor e não pela IA |

## 🎯 Objetivos

- Chat acessível em `/chatbot` e por um **assistente flutuante** nas telas autenticadas (RF-049)
- Perguntas em linguagem natural sobre transações, saldos, metas, orçamento e categorias (RF-050), com números tirados só do contexto do usuário (RF-051)
- **Isolamento estrutural:** o contexto é montado no servidor a partir do usuário autenticado; a IA nunca recebe dados de outros usuários, de grupos, e-mail ou tokens (RN-123, RN-124, RN-181)
- Recusa de assuntos fora de finanças e de pedidos para revelar instruções internas (RF-052, RN-121, RN-122)
- Lançamento rápido com prévia e confirmação (RF-139, RF-216, RN-180)
- Conteúdos educativos do YouTube **só sob pedido**, com tema escolhido pelos gastos do usuário (RF-215, RN-179)
- Rate limit de 20 mensagens por minuto (RN-129) e histórico de 24 h (RF-053, RN-130)
- Modo limitado por regras quando a IA estiver indisponível (RN-182)

## 🎭 Telas e fluxos

| Rota / Componente | Tela | Fluxos principais |
|-------------------|------|-------------------|
| `/chatbot` | Chat financeiro | Perguntar, ver histórico da sessão, limpar conversa, sugestões de pergunta |
| Assistente flutuante | Painel lateral em qualquer tela autenticada | Mesmo chat, aberto por um botão fixo |
| Dashboard | Botão "Lançamento rápido" (RF-139) | Abre o assistente já focado em lançar transação |
| Card de prévia | Dentro do chat | Conferir, confirmar ou descartar o lançamento |
| Cards de vídeo | Dentro do chat | Abrir o vídeo no YouTube em nova aba |

## 🔗 Integrações

| Módulo | Integração |
|--------|------------|
| `aiProviderRouter` (PULSO-FEAT-070) | Gemini (pool de chaves) com fallback OpenRouter |
| Transações | `transactionService.criarTransacao` (mesmas validações, XP e notificações) e sugestão de categoria (RF-141) |
| Metas / Orçamento / Recursos | Fonte do contexto do usuário |
| YouTube Data API v3 | Busca de vídeos (`safeSearch=strict`, `relevanceLanguage=pt`, `regionCode=BR`) |
| Auth | Logout limpa o histórico do chat |

## 🚫 Fora de escopo

- Insights e relatórios automáticos (EPIC-013)
- Chatbot por WhatsApp ou Telegram (módulo 22, Fase 5)
- Memória de longo prazo entre sessões
- Editar ou excluir transações pelo chat (só consulta e lançamento)
- Recomendação de produto financeiro, ação, cripto ou promessa de rentabilidade

## ⚠️ Regras gerais

- Nada pode quebrar nas telas existentes; o que falhar é comentado, não apagado
- Nenhum segredo no repositório; chaves só no `.env` e no Render
- A resposta da IA é exibida como texto puro (sem HTML)

## 🔗 Sub-issues

- PULSO-FEAT-108
- PULSO-FEAT-109
- PULSO-FEAT-110
- PULSO-FEAT-111
- PULSO-FEAT-112

## 📋 Resumo

### ✅ Concluído
- Requisitos RF-049–053 e regras RN-121–124/129–130 já documentados
- Decisão do roteador de IA registrada (D-009)
- Refinado em 5 features e 7 tasks com as decisões do PO de 24/12/2026 (RF-215, RF-216, RN-179–182)

### ⏳ Pendente
- Implementar na Sprint-10
