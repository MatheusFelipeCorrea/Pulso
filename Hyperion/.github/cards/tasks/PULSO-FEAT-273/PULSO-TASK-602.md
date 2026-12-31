---
card_id: "PULSO-TASK-602"
title: "API: Contas prontas e quem mais paga"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-273"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Contas prontas e quem mais paga

> **Contexto:** Feature PULSO-FEAT-273 · Épico PULSO-EPIC-011 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/expenseSplitService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/expenseSplitController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/expenseSplitRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/expenseSplitSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Modelos guardados por usuário; ranking calculado dos últimos meses
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O usuário deve poder começar uma divisão por um modelo pronto (mercado, pizza, combustível) (RF-835)
- [ ] A divisão deve mostrar quem mais pagou pela turma nos últimos meses (RF-836)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
