---
card_id: "PULSO-TASK-441"
title: "API: Remover o resumo semanal"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-176"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Remover o resumo semanal

> **Contexto:** Feature PULSO-FEAT-176 · Épico PULSO-EPIC-013 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/insightService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/insights/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/insightController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/insightSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Retirar o tipo do enum de notificação só depois que nada mais o usa; o resumo do dia entra no lugar
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] Notificação de segunda-feira deixa de ser enviada
- [ ] Job, serviço, tipo de notificação, preferência e testes removidos
- [ ] Documentação e cards atualizados
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
