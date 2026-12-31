---
card_id: "PULSO-TASK-413"
title: "API: Organizar lançamentos"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-162"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Organizar lançamentos

> **Contexto:** Feature PULSO-FEAT-162 · Épico PULSO-EPIC-003 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/transactionService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/transactionController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/transactionRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/transactionSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/tagService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/routes/tagRoutes.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/tagController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/tagRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Remover as tags: rota, serviço, repositório, seed e telas; migration que apaga as tabelas só depois do código sair
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O usuário deve poder selecionar vários lançamentos para mudar a categoria ou excluir (RF-335)
- [ ] A lista de transações deve mostrar a categoria de cada lançamento (RF-337)
- [ ] O usuário deve poder filtrar por faixa de valor (RF-338)
- [ ] O usuário deve poder mover os lançamentos de uma categoria para outra e excluir a antiga (RF-339)
- [ ] As tags saem do Pulso: API, telas, filtros, exportações e testes
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
