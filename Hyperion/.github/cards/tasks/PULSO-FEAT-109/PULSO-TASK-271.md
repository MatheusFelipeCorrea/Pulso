---
card_id: "PULSO-TASK-271"
title: "Prévia de lançamento, parser local e confirmação"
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
  - "Backend"
  - "Regra de Negócio"
---

# [TASK] Prévia de lançamento, parser local e confirmação

> **Contexto:** Sprint-10 · Feature PULSO-FEAT-109.

## 🛠️ Implementação

### `api/src/services/chatbot/quickAddService.js` (NOVO — CRIAR)
- `montarPrevia(usuarioId, rascunho)`: normaliza o que a IA extraiu (`tipo`, `valor`, `descricao`, `data`, `categoria`, `recurso`), casa a categoria pelo nome entre as do usuário, cai para `categorySuggestionService` e depois para "Outros"; recurso padrão `DINHEIRO`; data padrão hoje (São Paulo)
- `confirmar(usuarioId, previa)`: valida com Zod e chama `transactionService.criarTransacao`

### `api/src/services/chatbot/quickAddParser.js` (NOVO — CRIAR)
- Parser local para o modo limitado: "gastei 45 no almoço", "recebi 1500 de salário", "paguei 32,90 de uber no VR", "ontem"/"hoje"

## ✅ Critérios de Aceite

- Testes do parser (valor com vírgula, recurso, ontem/hoje, receita vs despesa)
- Teste de que a prévia não grava nada e de que confirmar passa pelo `criarTransacao`

## 📋 Resumo

### ✅ Concluído
- Implementada e testada na Sprint-10 (PR #672)

### ⏳ Pendente
- Nada
