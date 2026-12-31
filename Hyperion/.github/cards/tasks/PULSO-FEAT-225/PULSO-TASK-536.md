---
card_id: "PULSO-TASK-536"
title: "API: Tudo no calendário"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-225"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Tudo no calendário

> **Contexto:** Feature PULSO-FEAT-225 · Épico PULSO-EPIC-006 · API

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

- [ ] Os dias do calendário devem mostrar os valores (RF-625)
- [ ] O calendário deve reunir fatura, dívidas, divisões, metas, viagens e veículo (RF-626)
- [ ] O usuário deve poder filtrar o que aparece no calendário (RF-628)
- [ ] O calendário deve resumir o que vence na semana (RF-629)
- [ ] O calendário deve mostrar o fechamento da fatura e o melhor dia de compra (RF-632)
- [ ] O calendário deve ter uma visão do ano com os meses de maior gasto previsto (RF-633)
- [ ] A opção de ocultar valores deve valer no calendário (RF-635)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
