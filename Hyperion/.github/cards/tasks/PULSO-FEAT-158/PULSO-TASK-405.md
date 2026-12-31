---
card_id: "PULSO-TASK-405"
title: "API: Blocos dos novos módulos"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-158"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Blocos dos novos módulos

> **Contexto:** Feature PULSO-FEAT-158 · Épico PULSO-EPIC-002 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/dashboardService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/dashboardController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/routes/dashboardRoutes.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O painel deve exibir a fatura do cartão e o acerto da casa apenas a quem usa esses módulos (RF-329)
- [ ] O sistema deve exibir custo do mês e próxima manutenção no dashboard e nos insights, alertando quando o consumo piorar (RF-268)
- [ ] Cada bloco aparece só para quem usa o módulo
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
