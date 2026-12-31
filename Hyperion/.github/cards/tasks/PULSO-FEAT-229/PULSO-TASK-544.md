---
card_id: "PULSO-TASK-544"
title: "API: Acordos"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-229"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Acordos

> **Contexto:** Feature PULSO-FEAT-229 · Épico PULSO-EPIC-012 · API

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

- [ ] O usuário deve poder parcelar o acordo de uma dívida (RF-650)
- [ ] O usuário deve poder remarcar o prazo, mantendo o histórico (RF-652)
- [ ] O usuário deve poder perdoar uma dívida ou parte dela (RF-653)
- [ ] O usuário deve poder somar um novo valor a um empréstimo existente, com histórico (RF-656)
- [ ] O usuário deve poder abater uma dívida sem movimentar dinheiro (RF-657)
- [ ] O usuário deve poder juntar várias dívidas da mesma pessoa em um acordo (RF-658)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
