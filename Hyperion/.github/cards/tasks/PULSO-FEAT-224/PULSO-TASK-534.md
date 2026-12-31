---
card_id: "PULSO-TASK-534"
title: "API: Saldo previsto"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-224"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Saldo previsto

> **Contexto:** Feature PULSO-FEAT-224 · Épico PULSO-EPIC-006 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/reminderService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/calendarService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/reminderController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/reminderRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/reminderSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Um serviço só de previsão, usado por Calendário, Início, E se? e Assistente
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O calendário deve mostrar o saldo previsto por dia com o que está agendado, com estimativa opcional dos gastos do dia a dia (RF-623)
- [ ] O sistema deve mostrar quanto sobra até o próximo recebimento (RF-624)
- [ ] O sistema deve sugerir o melhor dia para pagar contas que vencem antes do recebimento (RF-630)
- [ ] O usuário deve poder ligar um alerta antes de o saldo previsto ficar negativo (RF-631)
- [ ] O sistema deve perguntar sobre contas habituais que não apareceram no mês (RF-634)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
