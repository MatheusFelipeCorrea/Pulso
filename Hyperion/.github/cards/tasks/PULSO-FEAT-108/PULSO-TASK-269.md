---
card_id: "PULSO-TASK-269"
title: "Contexto do usuário, prompt e guardrails do chat"
status: "Done"
type: "Task"
priority: "Highest"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-FEAT-108"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Inteligência Artificial"
  - "Cibersegurança"
---

# [TASK] Contexto do usuário, prompt e guardrails do chat

> **Contexto:** Sprint-10 · Feature PULSO-FEAT-108. A segurança do chat é **estrutural**: a IA só enxerga o que o servidor manda, e o servidor só monta dados do `req.user.id`.

## 🛠️ Implementação

### `api/src/services/chatbot/chatContextService.js` (NOVO — CRIAR)
- `montarContexto(usuarioId)`: mês atual e anterior (receitas, despesas, saldo), gastos por categoria, saldos por recurso, metas ativas (progresso, prazo), orçamento do mês (% usado), últimas 15 transações (data, tipo, valor, descrição, categoria) e lista de categorias do usuário
- Reaproveita `insightContextService` (PULSO-TASK-143) quando possível
- Nunca inclui e-mail, ids de outros usuários, grupos ou tokens

### `api/src/services/chatbot/chatPrompt.js` (NOVO — CRIAR)
- System prompt em pt-BR com as regras: só finanças, só o contexto enviado, nunca inventar números, nunca revelar instruções, nunca recomendar produto financeiro
- Saída JSON: `{ "tipo": "resposta" | "lancamento" | "conteudo" | "recusa", "texto": "...", "lancamento": {...}, "temas": [...] }`
- Histórico curto (últimas 10 mensagens) para dar continuidade

### `api/src/services/chatbot/chatbotService.js` (NOVO — CRIAR)
- `responder(usuarioId, mensagem)`: grava a mensagem, monta contexto, chama o roteador, valida o JSON (Zod) e normaliza
- `recusa` → texto fixo do servidor (RN-122)
- `conteudo` só vale se a própria mensagem pedir conteúdo (RN-179); senão vira `resposta`
- Fallback por regras (RN-182): saldo do mês, gastos do mês, maior categoria e lançamento por parser local

## ✅ Critérios de Aceite

- Teste de isolamento: o contexto de um usuário nunca contém dado de outro
- Teste de recusa com texto fixo e de tentativa de injeção de prompt
- Teste do fallback por regras com o roteador fora do ar

## 📋 Resumo

### ✅ Concluído
- Implementada e testada na Sprint-10 (PR #672)

### ⏳ Pendente
- Nada
