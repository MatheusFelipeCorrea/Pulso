---
card_id: "PULSO-TASK-526"
title: "API: Formas de dividir"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-220"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Formas de dividir

> **Contexto:** Feature PULSO-FEAT-220 · Épico PULSO-EPIC-011 · API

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

- [ ] Uma divisão deve aceitar mais de um pagador (RF-598)
- [ ] O usuário deve poder redistribuir a parte de quem não vai pagar (RF-599)
- [ ] O usuário deve poder salvar turmas de participantes (RF-600)
- [ ] O usuário deve poder juntar várias contas do mesmo evento em um acerto único (RF-604)
- [ ] Uma divisão igualitária deve ser criada apenas com valor e pessoas, com as demais opções recolhidas (RF-607)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
