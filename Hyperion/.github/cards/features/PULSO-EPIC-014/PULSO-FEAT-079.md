---
card_id: "PULSO-FEAT-079"
title: "Filas de eventos (notificação, e-mail, calendário, IA)"
status: "Backlog"
type: "Feature"
priority: "High"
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

# [FEATURE] Filas de eventos (notificação, e-mail, calendário, IA)

> **Contexto:** Sprint-8 · Épico PULSO-EPIC-014 (Mensageria e Tempo Real).

## 📝 Descrição

Desacoplar efeitos colaterais das requisições HTTP usando as 4 filas de eventos.

## ✅ Critérios de Aceite

- `event.notification` e `event.email` consumidos em segundo plano
- `event.calendar-sync` processa sincronizações Google Agenda
- `event.ai-insights` criada com consumidor stub (implementação real na Fase 4)
- Falha de e-mail não derruba a requisição do usuário

## 🔗 Sub-issues

- PULSO-TASK-159
- PULSO-TASK-160

## 📋 Resumo

### ✅ Concluído
- Escopo definido e decisões registradas (D-007, D-008, D-010)

### ⏳ Pendente
- PULSO-TASK-159 — Backend — event.notification e event.email
- PULSO-TASK-160 — Backend — event.calendar-sync e event.ai-insights (stub)
