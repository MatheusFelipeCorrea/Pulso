---
card_id: "PULSO-TASK-282"
title: "API: regras de ação, aplicar e dispensar sugestões"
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
  - "Backend"
  - "Banco de Dados"
  - "Regra de Negócio"
---

# [TASK] API: regras de ação, aplicar e dispensar sugestões

> **Contexto:** Sprint-10 · Feature PULSO-FEAT-116.

## 🛠️ Implementação

| Arquivo | Situação | Função |
|---------|----------|--------|
| `api/prisma/schema.prisma` + migration | MODIFICAR | Modelo `InsightAcao` (`insights_acoes`): usuarioId, mesReferencia, chave, tipo, status (`APLICADA`/`DISPENSADA`), referenciaId?, criadoEm; único em (usuarioId, mesReferencia, chave). Migration aditiva |
| `api/src/services/insights/insightSuggestionService.js` | NOVO — CRIAR | Regras que geram candidatas com `chave`, `tipo`, `params` e economia estimada |
| `api/src/services/insights/insightActionService.js` | NOVO — CRIAR | `aplicar` (cria orçamento/meta/lembrete pelos serviços existentes) e `dispensar` |
| `api/src/services/insights/insightGenerationService.js` | MODIFICAR | Entrega as candidatas à IA para redigir o texto por chave e junta o status de cada uma |
| `api/src/routes/insightRoutes.js` | MODIFICAR | `POST /api/insights/sugestoes/aplicar` e `/dispensar` com `{ mes, chave }` |

- A chave é estável (`ORCAMENTO:<categoriaId>`, `META:RESERVA`, `LEMBRETE:<assinatura>`) e o servidor recalcula os parâmetros na hora de aplicar (não confia no cliente)
- Aplicar duas vezes é idempotente (`409` ou devolve o resultado anterior)
- Se o recurso já existir (orçamento da categoria, reserva), a sugestão sai da lista

## ✅ Critérios de Aceite

- Testes: cada regra, aplicar (sucesso, repetido, recurso já existente), dispensar, isolamento por usuário, chave desconhecida da IA descartada

## 📋 Resumo

### ✅ Concluído
- Implementada e testada na Sprint-10 (PR #672)

### ⏳ Pendente
- Nada
