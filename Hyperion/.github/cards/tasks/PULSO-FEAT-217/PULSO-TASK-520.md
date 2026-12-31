---
card_id: "PULSO-TASK-520"
title: "API: Divisão ligada às finanças"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-217"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Divisão ligada às finanças

> **Contexto:** Feature PULSO-FEAT-217 · Épico PULSO-EPIC-011 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/expenseSplitService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/expenseSplitController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/expenseSplitRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/expenseSplitSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Só a parte do usuário conta como gasto; o resto é valor a receber
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] Quando o usuário paga a conta, o total deve sair do saldo, apenas a parte dele contar como gasto e no orçamento, e as devoluções voltarem ao saldo sem contar como renda (RF-582)
- [ ] Divisões quitadas devem ficar no histórico até o usuário apagá-las (RF-588)
- [ ] O usuário deve poder dividir um lançamento já existente (RF-596)
- [ ] Ao excluir uma divisão com lançamentos, o sistema deve perguntar o que fazer com eles (RF-606)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
