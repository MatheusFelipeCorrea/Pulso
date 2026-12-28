---
card_id: "PULSO-TASK-283"
title: "UI: botão Aplicar sugestão e janela de confirmação"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-FEAT-116"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] UI: botão Aplicar sugestão e janela de confirmação

> **Contexto:** Sprint-10 · Feature PULSO-FEAT-116.

## 🛠️ Implementação

| Arquivo | Situação | Função |
|---------|----------|--------|
| `web/src/components/features/insights/SuggestionsList/SuggestionsList.jsx` | MODIFICAR | Itens com impacto estimado, "Aplicar sugestão", "Dispensar" e estado "Aplicada ✓" |
| `web/src/components/features/insights/ApplySuggestionModal.jsx` | NOVO — CRIAR | Resumo do que será criado e botões Confirmar/Cancelar (modal do design system) |
| `web/src/services/insightService.js` | MODIFICAR | `aplicarSugestao`, `dispensarSugestao` |

## ✅ Critérios de Aceite

- Testes: abrir e confirmar, cancelar, erro da API, estado aplicado/dispensado

## 📋 Resumo

### ✅ Concluído
- Implementada e testada na Sprint-10 (PR #672)

### ⏳ Pendente
- Nada
