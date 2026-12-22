---
card_id: "PULSO-FEAT-078"
title: "Migração dos 11 jobs para filas"
status: "Done"
type: "Feature"
priority: "Highest"
sprint: "Sprint-8"
story_points: null
reporter: null
parent: "PULSO-EPIC-014"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Mensageria"
---

# [FEATURE] Migração dos 11 jobs para filas

> **Contexto:** Sprint-8 · Épico PULSO-EPIC-014 (Mensageria e Tempo Real).

## 📝 Descrição

Fazer o agendador (`node-cron`) apenas **publicar** mensagens, e mover a execução dos 11 jobs para consumidores das filas dedicadas.

## ✅ Critérios de Aceite

- Cada job possui fila própria e consumidor
- Sem broker, o job roda localmente como hoje
- Consumidores idempotentes (reprocessar a mesma mensagem não duplica notificações nem dados)
- Rotas `/api/cron/*` continuam funcionando

## 🔗 Sub-issues

- PULSO-TASK-156
- PULSO-TASK-157
- PULSO-TASK-158

## 📋 Resumo

### ✅ Concluído
- Escopo definido e decisões registradas (D-007, D-008, D-010)

### ✅ Entregue
- Implementado e testado na Sprint-8 (PR #616)
