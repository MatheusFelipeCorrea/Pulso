---
card_id: "PULSO-TASK-281"
title: "UI: enviar foto de cupom no chat"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-FEAT-115"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
  - "Acessibilidade"
---

# [TASK] UI: enviar foto de cupom no chat

> **Contexto:** Sprint-10 · Feature PULSO-FEAT-115.

## 🛠️ Implementação

| Arquivo | Situação | Função |
|---------|----------|--------|
| `web/src/components/features/chatbot/ChatInput/ChatInput.jsx` | MODIFICAR | Botão de clipe/câmera (com `aria-label` e Tooltip do design system), miniatura e remover antes de enviar |
| `web/src/services/chatbotService.js` | MODIFICAR | `enviarCupom(arquivo)` com `FormData` |

- Validar tipo e tamanho no navegador antes de enviar; mostrar "Lendo o cupom…" durante o envio
- Em celulares, o seletor abre a câmera (`accept="image/*"`; `capture` opcional)
- Input de arquivo escondido usa a classe permitida do guard de UI (`sr-only`)

## ✅ Critérios de Aceite

- Testes: seleção válida, arquivo inválido, remover miniatura, erro 503 e 429

## 📋 Resumo

### ✅ Concluído
- Implementada e testada na Sprint-10 (PR #672)

### ⏳ Pendente
- Nada
