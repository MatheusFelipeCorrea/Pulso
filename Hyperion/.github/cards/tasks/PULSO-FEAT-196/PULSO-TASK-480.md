---
card_id: "PULSO-TASK-480"
title: "API: Desafios e XP justos"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-196"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Desafios e XP justos

> **Contexto:** Feature PULSO-FEAT-196 · Épico PULSO-EPIC-019 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/gamificationService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/gamification/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/gamificationController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/gamificationSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Rodar as regras novas só para a frente, sem tirar conquista de ninguém
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] Desafios de limite e de dias sem gasto só devem valer com um mínimo de dias ativos; um dia sem gasto precisa ser confirmado por lançamento ou pelo usuário (RF-471)
- [ ] O quiz só deve ser concluído, render XP e contar para o streak quando houver um mínimo de perguntas respondidas (RF-472)
- [ ] Conquistas por quantidade devem contar apenas lançamentos com mais de 24 horas (RF-474)
- [ ] XP de conquistas sincronizadas retroativamente não deve contar no ranking semanal (RF-475)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
