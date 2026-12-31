---
card_id: "PULSO-TASK-530"
title: "API: Ajustes do calendário"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-222"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Ajustes do calendário

> **Contexto:** Feature PULSO-FEAT-222 · Épico PULSO-EPIC-006 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/reminderService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/calendarService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/reminderController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/reminderRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/reminderSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] Contas vencidas e não pagas devem aparecer sempre no calendário, destacadas (RF-616)
- [ ] Os ajustes de saldo da importação não devem aparecer como gasto ou receita nos dias (RF-617)
- [ ] Transferências devem aparecer identificadas, sem contar como gasto (RF-618)
- [ ] O resumo do mês atual deve comparar com o mesmo período do mês anterior (RF-621)
- [ ] O usuário deve poder registrar um lançamento a partir do dia (RF-622)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
