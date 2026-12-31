---
card_id: "PULSO-TASK-470"
title: "API: Números justos"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-191"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Números justos

> **Contexto:** Feature PULSO-FEAT-191 · Épico PULSO-EPIC-018 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/reportService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/reportPeriodService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/reportController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/reportSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- A regra de período comparável é a mesma do Início e do Calendário
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O mês em andamento deve ser comparado com o mesmo número de dias do período anterior (RF-453)
- [ ] Os relatórios devem ignorar lançamentos pendentes e agendados (RF-454)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
