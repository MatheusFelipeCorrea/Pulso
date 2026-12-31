---
card_id: "PULSO-TASK-397"
title: "API: Saldo do mês e total acumulado"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-154"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Saldo do mês e total acumulado

> **Contexto:** Feature PULSO-FEAT-154 · Épico PULSO-EPIC-002 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/dashboardService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/dashboardController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/routes/dashboardRoutes.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] "Disponível no mês" continua como está
- [ ] "Total acumulado" aparece junto, somando as sobras dos meses anteriores
- [ ] A tela deixa clara a diferença entre os dois valores
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
