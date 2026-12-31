---
card_id: "PULSO-TASK-486"
title: "API: Do jeito de cada um"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-199"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Do jeito de cada um

> **Contexto:** Feature PULSO-FEAT-199 · Épico PULSO-EPIC-019 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/gamificationService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/gamification/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/gamificationController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/gamificationSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- O ranking nasce desligado
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O usuário deve poder escolher o desafio do mês entre opções e trocá-lo uma vez (RF-482)
- [ ] O usuário deve poder ligar e desligar separadamente quiz, streak, ranking, desafios e dica (RF-483)
- [ ] O sistema deve mostrar quanto os desafios concluídos economizaram em relação à média (RF-484)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
