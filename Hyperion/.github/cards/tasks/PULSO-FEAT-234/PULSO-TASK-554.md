---
card_id: "PULSO-TASK-554"
title: "API: Fila e decisão"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-234"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Fila e decisão

> **Contexto:** Feature PULSO-FEAT-234 · Épico PULSO-EPIC-010 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/purchasePlanningService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/purchasePlanningController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/purchasePlanningRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/purchasePlanningSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- A fila reparte a sobra depois das metas
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] Com vários itens, o prazo deve ser calculado em fila pela prioridade, repartindo a sobra (RF-668)
- [ ] O usuário deve poder reordenar a fila de compras (RF-676)
- [ ] Com uma data desejada, o sistema deve mostrar quanto guardar por mês (RF-677)
- [ ] O sistema deve indicar se a compra cabe hoje, considerando o saldo previsto (RF-678)
- [ ] O usuário deve poder ativar uma espera antes de decidir a compra (RF-681)
- [ ] Ao receber dinheiro extra, o sistema deve sugerir qual item antecipar (RF-684)
- [ ] O usuário deve poder registrar que desistiu e ver quanto economizou (RF-685)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
