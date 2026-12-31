---
card_id: "PULSO-TASK-454"
title: "API: Avisos sob controle"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-183"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Avisos sob controle

> **Contexto:** Feature PULSO-FEAT-183 · Épico PULSO-EPIC-006 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/reminderService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/calendarService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/reminderController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/reminderRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/reminderSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Juntar os avisos do dia no job e respeitar o horário de silêncio
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O aviso deve ser opcional em cada lembrete, inclusive a cobrança depois do vencimento (RF-432)
- [ ] Contas vencidas devem continuar avisando até serem pagas (RF-417)
- [ ] O usuário deve poder adiar um aviso (RF-421)
- [ ] O usuário deve poder receber os avisos por email (RF-423)
- [ ] O usuário deve poder escolher vários avisos por lembrete (RF-425)
- [ ] Os avisos de um mesmo dia devem ser juntados em uma notificação (RF-426)
- [ ] Nenhuma conta atrasada sai da lista sozinha
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
