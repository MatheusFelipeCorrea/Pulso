---
card_id: "PULSO-TASK-528"
title: "API: Divisão fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-221"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Divisão fase 2

> **Contexto:** Feature PULSO-FEAT-221 · Épico PULSO-EPIC-011 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/expenseSplitService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/expenseSplitController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/expenseSplitRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/expenseSplitSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O usuário deve poder dividir por itens consumidos (RF-608)
- [ ] O usuário deve poder ratear gorjeta ou taxa de serviço (RF-609)
- [ ] O usuário deve poder repetir uma divisão periodicamente (RF-610)
- [ ] Um participante sem conta deve poder ver a própria parte por um link (RF-611)
- [ ] O usuário deve poder anexar a foto do comprovante (RF-612)
- [ ] A divisão deve aceitar moeda estrangeira com a cotação do dia (RF-613)
- [ ] Participantes com conta no Pulso devem receber a cobrança e confirmar o pagamento (RF-614)
- [ ] O usuário deve poder arredondar a parte de cada participante (RF-615)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
