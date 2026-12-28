---
card_id: "PULSO-FEAT-116"
title: "Sugestões acionáveis (Aplicar sugestão)"
status: "Done"
type: "Feature"
priority: "Medium"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-EPIC-013"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Inteligência Artificial"
  - "Regra de Negócio"
---

# [FEATURE] Sugestões acionáveis (Aplicar sugestão)

> **Contexto:** Sprint-10 · Épico PULSO-EPIC-013. Cada sugestão de economia vem com um botão que cria de verdade o orçamento, a meta ou o lembrete, depois de confirmar com o usuário.

**Refs:** RF-046 · RF-223 · RN-185 · RN-186

## 📝 Descrição

Como usuário, eu quero aplicar uma sugestão com um clique, para sair da leitura do insight e já agir.

## ✅ Critérios de Aceite

### Cenário 1 — Aplicar com confirmação
**Dado** a sugestão "Defina um limite de R$ 480 para Delivery",  
**Quando** o usuário clica em "Aplicar sugestão",  
**Então** abre uma janela com o resumo do que será criado (tipo, nome, valor);  
**E** só ao confirmar o orçamento é criado pelo mesmo serviço da tela de Orçamentos (RN-186).

### Cenário 2 — Estado persistente
- Depois de aplicada, a sugestão mostra "Aplicada ✓" com atalho para o item criado e não reaparece como pendente
- "Dispensar" esconde a sugestão no mês
- Regenerar o painel **não** recria nem reativa sugestões já aplicadas ou dispensadas (chave estável por mês)

### Cenário 3 — A IA não decide a ação
- As ações (tipo e parâmetros) são calculadas por regras no servidor; a IA só escreve título e texto de cada sugestão, por chave. Chaves desconhecidas devolvidas pela IA são descartadas (RN-185)

### Tipos de ação
- `ORCAMENTO`: categoria com alta de 15% ou mais sobre a média dos 3 meses anteriores, gasto de pelo menos R$ 50 e sem orçamento → limite igual à média
- `META`: sem reserva de emergência e com sobra média positiva → meta de Reserva de Emergência (RF-142)
- `LEMBRETE`: assinatura recorrente detectada (PULSO-FEAT-117) → lembrete para revisar na data prevista de cobrança

## 🔗 Sub-issues

- PULSO-TASK-282
- PULSO-TASK-283

## 📋 Resumo

### ✅ Concluído
- Aplicar sugestão cria orçamento, meta ou lembrete com confirmação
- Entregue na Sprint-10 (PR #672), com testes de API e Web e verificação manual no navegador
- Spec: `Hyperion/.github/plans/specs/PULSO-EPIC-013/`

### ⏳ Pendente
- Nada
