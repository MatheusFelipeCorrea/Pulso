---
card_id: "PULSO-TASK-272"
title: "Card de prévia no chat e botão de lançamento rápido no Dashboard"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-FEAT-109"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Card de prévia no chat e botão de lançamento rápido no Dashboard

> **Contexto:** Sprint-10 · Feature PULSO-FEAT-109 (RF-139).

## 🛠️ Implementação

### `web/src/components/features/chatbot/TransactionPreviewCard.jsx` (NOVO — CRIAR)
- Mostra tipo, valor, descrição, categoria, recurso e data; botões **Confirmar** e **Descartar**
- Estados: confirmando, registrado, descartado e erro (mensagem da API)

### `web/src/pages/DashboardPage.jsx` (EXISTENTE — MODIFICAR)
- Botão "Lançamento rápido" ao lado de "Importar extrato", que abre o assistente no modo lançamento
- Ao registrar pelo chat, o Dashboard recarrega

## ✅ Critérios de Aceite

- Testes do card (confirmar, descartar, erro) e do botão no Dashboard

## 📋 Resumo

### ✅ Concluído
- Implementada e testada na Sprint-10 (PR #672)

### ⏳ Pendente
- Nada
