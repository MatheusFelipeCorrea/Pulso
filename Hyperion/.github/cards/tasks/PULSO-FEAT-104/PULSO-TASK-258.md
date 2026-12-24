---
card_id: "PULSO-TASK-258"
title: "Avaliador de conquistas: eventos, job diário e sincronização retroativa"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-104"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Regra de Negócio"
  - "Cron"
  - "Notificações"
---

# [TASK] Avaliador de conquistas: eventos, job diário e sincronização retroativa

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-104. Hoje cada conquista tem um `if` espalhado (`processarAposTransacao`, `processarAposCriarMeta`). Com 76 critérios, a avaliação vira um motor por tipo de critério.

## 🛠️ Implementação

### `api/src/services/gamification/achievementEvaluator.js` (NOVO — CRIAR)
- Avaliadores por `criterio.tipo` (contagem, streak, mês fechado, sequência de meses, limiar de valor…), cada um devolvendo `{ atingido, atual, alvo }`
- `avaliarEvento(usuarioId, evento)`: evento → só as conquistas daquele grupo (ex.: `TRANSACAO_CRIADA` → Registro, Primeiros passos e Constância)
- `progresso(usuarioId)`: `atual`/`alvo` das bloqueadas para a tela (consultas agregadas, sem N+1)

### Ganchos (EXISTENTES — MODIFICAR, um `await` cada, com erro capturado para nunca quebrar o fluxo principal)
- `transactionService` (criar), `categoryService`, `budgetService`, `metaService` (criar, aporte, concluir), `importService`, `debtService` (criar, quitar), `viagemService`, `grupoService`, `expenseSplitService`, `purchasePlanningService` (comprado), perfil (avatar/modo de uso), quiz e desafio

### Job diário (`/api/cron/daily`, EXISTENTE — MODIFICAR)
- No dia 1: avalia os critérios de mês fechado (mês positivo, orçamento, poupança, "mais leve", "mês sem furos", sequências)
- Todo dia: `LIVRE`, `COLCHAO`/`RESERVA_DE_EMERGENCIA` e conquistas de elo pendentes
- Em lotes, só para usuários com o módulo ligado

### Sincronização retroativa
- `sincronizarConquistas(usuarioId)` na primeira ativação e uma vez para a base atual (script idempotente): desbloqueia o que já foi cumprido, concede o XP e manda **uma** notificação de resumo ("Você já tinha 9 conquistas!")

## ✅ Critérios de Aceite

- Cada tipo de critério com teste (atingido, não atingido, borda)
- Falha na gamificação não derruba a criação de transação/meta/etc. (teste)
- Job em lote idempotente (rodar duas vezes não duplica nada)
- Sincronização retroativa não gera mais de 1 notificação

## 📋 Resumo

### ✅ Concluído
- `achievementRules`/`achievementEvaluator` por eventos, `conquistasService` (desbloqueio idempotente, sincronização, job diário em lotes) e `GET /conquistas`
- Contagens ignoram ajustes da importação e usam o fuso de São Paulo; conquistas de elo avaliadas por último

### ⏳ Pendente
- Nada
