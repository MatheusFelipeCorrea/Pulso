---
card_id: "PULSO-TASK-277"
title: "UI: prévias em lote, desfazer e cards de ação"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-FEAT-113"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] UI: prévias em lote, desfazer e cards de ação

> **Contexto:** Sprint-10 · Feature PULSO-FEAT-113.

## 🛠️ Implementação

| Arquivo | Situação | Função |
|---------|----------|--------|
| `web/src/components/features/chatbot/TransactionPreviewCard.jsx` | MODIFICAR | Lista de prévias com "Confirmar todos" e confirmação individual |
| `web/src/components/features/chatbot/ActionPreviewCard.jsx` | NOVO — CRIAR | Prévia de aporte e de lembrete |
| `web/src/components/features/chatbot/DebtSummaryCard.jsx` | NOVO — CRIAR | Resultado da consulta de dívida |
| `web/src/components/features/chatbot/ChatMessage/ChatMessage.jsx` | MODIFICAR | Botão "Desfazer" na confirmação (some após 24 h ou depois de desfeito) |
| `web/src/services/chatbotService.js` | MODIFICAR | `confirmarLancamentos`, `confirmarAcao`, `desfazerLancamentos` |

- Usar só componentes do design system (botões, Tooltip simples, sem `title=` nativo)

## ✅ Critérios de Aceite

- Testes dos cards, do desfazer e dos estados de erro

## 📋 Resumo

### ✅ Concluído
- Implementada e testada na Sprint-10 (PR #672)

### ⏳ Pendente
- Nada
