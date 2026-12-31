---
card_id: "PULSO-TASK-411"
title: "API: Lançar mais rápido e sem erro"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-161"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Lançar mais rápido e sem erro

> **Contexto:** Feature PULSO-FEAT-161 · Épico PULSO-EPIC-003 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/transactionService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/transactionController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/transactionRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/transactionSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O usuário deve poder duplicar um lançamento (RF-334)
- [ ] O usuário deve poder desfazer uma exclusão (RF-336)
- [ ] O formulário deve oferecer "salvar e adicionar outra" e lembrar o último recurso usado (RF-340)
- [ ] O sistema deve avisar sobre um lançamento possivelmente duplicado antes de salvar (RF-345)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
