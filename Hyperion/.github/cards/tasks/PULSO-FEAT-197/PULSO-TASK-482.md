---
card_id: "PULSO-TASK-482"
title: "API: Streak que não desanima"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-197"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Streak que não desanima

> **Contexto:** Feature PULSO-FEAT-197 · Épico PULSO-EPIC-019 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/gamificationService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/gamification/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/gamificationController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/gamificationSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O usuário deve poder receber um aviso opcional de streak em risco, no horário que escolher (RF-476)
- [ ] O usuário deve poder confirmar "hoje não gastei nada" para manter o streak (RF-477)
- [ ] O usuário deve ganhar protetores de streak, usados automaticamente em um dia esquecido (RF-478)
- [ ] O usuário deve poder pausar o streak em férias ou imprevistos, com limite de dias por ano (RF-485)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
