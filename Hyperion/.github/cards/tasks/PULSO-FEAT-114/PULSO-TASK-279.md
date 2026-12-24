---
card_id: "PULSO-TASK-279"
title: "UI: card de simulação e atalhos no chat"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-FEAT-114"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] UI: card de simulação e atalhos no chat

> **Contexto:** Sprint-10 · Feature PULSO-FEAT-114.

## 🛠️ Implementação

| Arquivo | Situação | Função |
|---------|----------|--------|
| `web/src/components/features/chatbot/SimulationCard.jsx` | NOVO — CRIAR | Card com veredito, parcela, comprometimento e barras |
| `web/src/components/features/chatbot/ChatShortcuts.jsx` | NOVO — CRIAR | Chips de atalho no estado vazio e acima do campo |
| `web/src/services/chatbotService.js` | MODIFICAR | `listarAtalhos` |

## ✅ Critérios de Aceite

- Testes do card e dos atalhos (clicar envia a mensagem)

## 📋 Resumo

### ✅ Concluído
- Implementada e testada na Sprint-10 (PR #672)

### ⏳ Pendente
- Nada
