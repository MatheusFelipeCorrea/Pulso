---
card_id: "PULSO-TASK-274"
title: "ChatWindow, assistente flutuante, hook e client"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-FEAT-111"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] ChatWindow, assistente flutuante, hook e client

> **Contexto:** Sprint-10 · Feature PULSO-FEAT-111.

## 🛠️ Implementação

| Arquivo | Situação | Função |
|---------|----------|--------|
| `web/src/services/chatbotService.js` | EXISTENTE (vazio) — PREENCHER | `listarConversas`, `criarConversa`, `listarMensagens(conversaId)`, `enviarMensagem`, `renomearConversa`, `excluirConversa`, `confirmarLancamento` |
| `web/src/hooks/useChatbot.js` | EXISTENTE (vazio) — PREENCHER | Estado da conversa, envio otimista, erros |
| `web/src/components/features/chatbot/ChatWindow/ChatWindow.jsx` | EXISTENTE (vazio) — PREENCHER | Lista + campo + sugestões |
| `web/src/components/features/chatbot/ChatMessage/ChatMessage.jsx` | EXISTENTE (vazio) — PREENCHER | Bolha (texto puro) + cards |
| `web/src/components/features/chatbot/ChatInput/ChatInput.jsx` | EXISTENTE (vazio) — PREENCHER | Textarea com Enter/Shift+Enter e contador |
| `web/src/components/features/chatbot/ChatLauncher.jsx` | NOVO — CRIAR | Botão fixo + painel lateral |
| `web/src/components/features/chatbot/VideoSuggestions.jsx` | NOVO — CRIAR | Cards de vídeo |
| `web/src/pages/ChatbotPage.jsx` | NOVO — CRIAR | Rota `/chatbot` com a lista lateral de conversas |
| `web/src/components/features/chatbot/ConversationList.jsx` | NOVO — CRIAR | Lista, "Nova conversa", renomear e excluir (modal de confirmação do design system) |
| `web/src/components/layouts/MainLayout/MainLayout.jsx` | EXISTENTE — MODIFICAR | Monta o `ChatLauncher` |
| `web/src/App.jsx` | EXISTENTE — MODIFICAR | Rota `/chatbot` sai do `InDevelopmentPage` |
| `web/src/styles/chatbot.css` | NOVO — CRIAR | Estilos (`chat-`) |

## ✅ Critérios de Aceite

- Testes da página, do painel flutuante, do hook e do client

## 📋 Resumo

### ✅ Concluído
- Implementada e testada na Sprint-10 (PR #672)

### ⏳ Pendente
- Nada
