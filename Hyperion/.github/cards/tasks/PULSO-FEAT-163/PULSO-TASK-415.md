---
card_id: "PULSO-TASK-415"
title: "API: Ajuste de saldo, parcelas e reembolso"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-163"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Ajuste de saldo, parcelas e reembolso

> **Contexto:** Feature PULSO-FEAT-163 · Épico PULSO-EPIC-003 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/transactionService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/transactionController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/transactionRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/transactionSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- O ajuste é um lançamento próprio, fora de receita e despesa
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O usuário deve poder ajustar o saldo de um recurso informando o valor real, sem contar como receita ou despesa (RF-344)
- [ ] O usuário deve poder parcelar uma compra sem cartão, com as parcelas agendadas (RF-346)
- [ ] O usuário deve poder registrar reembolso ou estorno, abatendo o gasto original (RF-347)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
