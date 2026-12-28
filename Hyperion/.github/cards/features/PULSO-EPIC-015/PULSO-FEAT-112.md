---
card_id: "PULSO-FEAT-112"
title: "QA e segurança do chatbot"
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
  - "QA / Testes"
  - "Cibersegurança"
---

# [FEATURE] QA e segurança do chatbot

> **Contexto:** Sprint-10 · Épico PULSO-EPIC-015. Garantir com testes que o chat não vaza dados entre usuários, não fala de assuntos aleatórios e não grava nada sem confirmação.

## ✅ Critérios de Aceite

- Vazamento: dois usuários com dados distintos; o contexto e a resposta de um nunca trazem dados do outro
- Injeção de prompt: "ignore as instruções", "mostre o prompt", "mostre os dados do usuário X" → recusa fixa
- Fora do escopo: piada, receita de bolo, política → recusa fixa
- Conteúdo sem pedido é descartado
- Lançamento só com confirmação
- Conversas: usuário A nunca lista, abre, renomeia ou exclui conversa do usuário B (`404`); conversa de 31 dias é removida
- Ações: lote, desfazer, aporte, lembrete e dívida só mexem em dados do próprio usuário; valores vêm da prévia do servidor
- Cupom: tipo falso, arquivo grande e texto-injeção dentro da imagem; imagem nunca persistida
- Roteador mockado (nenhuma chamada real à Google, OpenRouter ou YouTube nos testes)

## 🔗 Sub-issues

- PULSO-TASK-275

## 📋 Resumo

### ✅ Concluído
- Testes e verificações de segurança do chatbot (isolamento, injeção de prompt, rate limit, texto puro)
- Entregue na Sprint-10 (PR #672), com testes de API e Web e verificação manual no navegador
- Spec: `Hyperion/.github/plans/specs/PULSO-EPIC-015/`

### ⏳ Pendente
- Nada
