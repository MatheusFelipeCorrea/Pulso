---
card_id: "PULSO-TASK-407"
title: "API: Contas agendadas e saldo correto"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-159"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Contas agendadas e saldo correto

> **Contexto:** Feature PULSO-FEAT-159 · Épico PULSO-EPIC-003 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/transactionService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/transactionController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/transactionRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/transactionSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- A situação do lançamento (pendente ou confirmado) decide se ele entra no saldo; migrar os lançamentos futuros já gravados
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] Lançamentos com data futura, inclusive recorrentes, devem ficar pendentes e não entrar nos saldos até serem confirmados (RF-330)
- [ ] O usuário deve poder agendar uma conta ou receita futura e confirmar com "paguei" ou "recebi", ajustando valor e data (RF-331)
- [ ] Lançamentos futuros já gravados são convertidos para pendentes
- [ ] Lembrete com valor e conta agendada são a mesma coisa no sistema
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
