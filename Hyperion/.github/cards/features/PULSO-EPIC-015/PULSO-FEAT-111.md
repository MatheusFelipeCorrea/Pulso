---
card_id: "PULSO-FEAT-111"
title: "Interface do chat: /chatbot e assistente flutuante"
status: "Backlog"
type: "Feature"
priority: "High"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-EPIC-015"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
  - "Acessibilidade"
---

# [FEATURE] Interface do chat: /chatbot e assistente flutuante

> **Contexto:** Sprint-10 · Épico PULSO-EPIC-015. A rota `/chatbot` já está no menu, mas cai no `InDevelopmentPage`, e os componentes `ChatWindow`, `ChatMessage` e `ChatInput` existem como arquivos vazios.

**Refs:** RF-049 · RF-053

## 📝 Descrição

Como usuário, eu quero conversar com o assistente numa tela própria ou num painel que abre de qualquer lugar do app, para tirar dúvidas sem perder o que estou fazendo.

## ✅ Critérios de Aceite

- `/chatbot` com a conversa, sugestões de pergunta no estado vazio e botão "Limpar conversa"
- Assistente flutuante (botão fixo no canto) nas telas autenticadas, exceto em `/chatbot`
- Mensagens do assistente renderizadas como texto puro; cards de prévia e de vídeo quando vierem
- Estados: carregando histórico, "digitando…", erro com "Tentar de novo", 429 com aviso, modo limitado
- Acessível: `aria-live` nas respostas, Enter envia e Shift+Enter quebra linha, Esc fecha o painel, foco no campo ao abrir
- Tema claro e escuro

## 🔗 Sub-issues

- PULSO-TASK-274

## 📋 Resumo

### ✅ Concluído
- Mapa de UI definido

### ⏳ Pendente
- PULSO-TASK-274
