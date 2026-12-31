---
card_id: "PULSO-TASK-538"
title: "API: Calendário fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-226"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Calendário fase 2

> **Contexto:** Feature PULSO-FEAT-226 · Épico PULSO-EPIC-006 · API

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

- [ ] O calendário deve ter visão de semana (RF-636)
- [ ] O calendário deve ter um mapa de calor dos gastos (RF-637)
- [ ] O usuário deve poder simular o pagamento em outro dia (RF-638)
- [ ] O usuário deve poder assinar o calendário no Apple Calendar ou Outlook (RF-639)
- [ ] O usuário deve poder arrastar uma conta para remarcá-la (RF-640)
- [ ] O usuário deve poder cadastrar datas importantes com o valor que pretende gastar (RF-641)
- [ ] O usuário deve poder imprimir ou exportar o mês em PDF (RF-642)
- [ ] O calendário deve marcar a sequência de dias sem gastar (RF-643)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
