---
card_id: "PULSO-TASK-484"
title: "API: Missões e XP por hábitos"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-198"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Missões e XP por hábitos

> **Contexto:** Feature PULSO-FEAT-198 · Épico PULSO-EPIC-019 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/gamificationService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/gamification/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/gamificationController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/gamificationSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Extrato de XP como fonte única: o total é a soma dele
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O XP de hábitos financeiros deve pesar mais que o XP do quiz (RF-473)
- [ ] O sistema deve propor missões semanais curtas ligadas à organização financeira (RF-479)
- [ ] Pagar conta em dia, fechar o mês no azul e respeitar o orçamento devem render XP (RF-480)
- [ ] O usuário deve poder consultar o extrato de XP, com a origem de cada ganho (RF-481)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
