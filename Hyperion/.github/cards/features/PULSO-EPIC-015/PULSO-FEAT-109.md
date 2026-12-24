---
card_id: "PULSO-FEAT-109"
title: "Lançamento rápido por texto com prévia e confirmação"
status: "Done"
type: "Feature"
priority: "High"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-EPIC-015"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Inteligência Artificial"
  - "Regra de Negócio"
---

# [FEATURE] Lançamento rápido por texto com prévia e confirmação

> **Contexto:** Sprint-10 · Épico PULSO-EPIC-015. Fecha o RF-139 (quick-add do Dashboard, que dependia do chat) e cria o RF-216. Decisão do PO: **nada é gravado sem o clique em Confirmar**.

**Refs:** RF-139 · RF-216 · RN-180

## 📝 Descrição

Como usuário, eu quero escrever "gastei 45 no almoço no VR" e ver o lançamento pronto para confirmar, para registrar gastos em segundos.

## ✅ Critérios de Aceite

### Cenário 1 — Prévia
**Dado** a mensagem "gastei 45 reais no almoço hoje no VR",  
**Quando** o chat responde,  
**Então** vem `tipo: "lancamento"` com uma prévia: DESPESA, R$ 45,00, "Almoço", categoria do próprio usuário (Alimentação), recurso VR e data de hoje.  
**E** nada é gravado ainda.

### Cenário 2 — Confirmar
**Quando** o usuário clica **Confirmar**,  
**Então** `POST /api/chatbot/lancamentos` cria a transação pelo `transactionService.criarTransacao` (mesmas validações, XP, streak e notificações) e o chat mostra "Lançamento registrado".

### Cenário 3 — Dados faltando ou inválidos
- Sem valor → o chat pergunta o valor (sem prévia)
- Categoria inexistente → usa a sugestão por histórico (RF-141) ou "Outros"
- Recurso incompatível com a categoria → `400` com a mesma mensagem da tela de transações

### Cenário 4 — Quick-add no Dashboard (RF-139)
**Dado** o Dashboard,  
**Quando** o usuário clica em "Lançamento rápido",  
**Então** o assistente abre focado em lançar, com exemplos de frases.

## 🔗 Sub-issues

- PULSO-TASK-271
- PULSO-TASK-272

## 📋 Resumo

### ✅ Concluído
- Lançamento rápido por texto com prévia e confirmação (nada grava antes do Confirmar)
- Entregue na Sprint-10 (PR #672), com testes de API e Web e verificação manual no navegador
- Spec: `Hyperion/.github/plans/specs/PULSO-EPIC-015/`

### ⏳ Pendente
- Nada
