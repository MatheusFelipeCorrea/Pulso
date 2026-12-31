---
card_id: "PULSO-TASK-604"
title: "API: Simular acordo"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-274"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Simular acordo

> **Contexto:** Feature PULSO-FEAT-274 · Épico PULSO-EPIC-012 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/debtService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/debtController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/debtRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/debtSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Só faz a conta; aceitar cria as parcelas como contas a confirmar
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O usuário deve poder simular a proposta de acordo de uma dívida e comparar com o que paga hoje (RF-837)
- [ ] Ao aceitar o acordo, as parcelas devem entrar nas contas para confirmar (RF-838)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
