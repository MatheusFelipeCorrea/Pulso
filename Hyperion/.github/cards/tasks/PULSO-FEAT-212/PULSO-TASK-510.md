---
card_id: "PULSO-TASK-510"
title: "API: Repetição e sobra"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-212"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Repetição e sobra

> **Contexto:** Feature PULSO-FEAT-212 · Épico PULSO-EPIC-009 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/budgetService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/budgetController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/budgetRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/budgetSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O usuário deve poder configurar a repetição do orçamento a cada mês (desligada por padrão) (RF-554)
- [ ] Ao ligar a repetição, o usuário deve poder escolher quais categorias repetem (RF-566)
- [ ] O usuário deve escolher o destino da sobra: acumular, enviar a uma meta ou deixar livre (RF-570)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
