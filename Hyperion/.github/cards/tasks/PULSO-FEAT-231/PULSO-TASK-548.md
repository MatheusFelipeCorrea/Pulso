---
card_id: "PULSO-TASK-548"
title: "API: Dívidas fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-231"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Dívidas fase 2

> **Contexto:** Feature PULSO-FEAT-231 · Épico PULSO-EPIC-012 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/debtService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/debtController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/debtRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/debtSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O usuário deve poder aplicar juros ou correção a uma dívida (RF-660)
- [ ] O usuário deve poder anexar o comprovante do empréstimo ou pagamento (RF-661)
- [ ] O usuário deve poder gerar o recibo do empréstimo em PDF (RF-662)
- [ ] O usuário deve poder controlar empréstimo bancário e financiamento, com parcelas, juros e saldo restante (RF-663)
- [ ] O sistema deve sugerir um plano para quitar as dívidas (RF-664)
- [ ] O usuário deve poder registrar o empréstimo de um objeto (RF-665)
- [ ] O sistema deve indicar quanto o usuário consegue emprestar sem faltar dinheiro (RF-666)
- [ ] O sistema deve mostrar, só para o usuário, o histórico de pagamento de cada pessoa (RF-667)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
