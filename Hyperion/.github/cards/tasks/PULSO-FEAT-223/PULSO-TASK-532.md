---
card_id: "PULSO-TASK-532"
title: "API: Recebimentos e dias úteis"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-223"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Recebimentos e dias úteis

> **Contexto:** Feature PULSO-FEAT-223 · Épico PULSO-EPIC-006 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/reminderService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/calendarService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/reminderController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/reminderRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/reminderSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Feriados nacionais em arquivo por ano, sem depender de API paga
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] Os recebimentos devem aceitar dia útil, além de dia fixo (RF-619)
- [ ] O usuário deve poder confirmar no dia se o valor previsto foi recebido, separando previsto de recebido (RF-620)
- [ ] O calendário deve considerar dias úteis e feriados nacionais (RF-627)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
