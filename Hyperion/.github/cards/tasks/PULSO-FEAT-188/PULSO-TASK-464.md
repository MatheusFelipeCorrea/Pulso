---
card_id: "PULSO-TASK-464"
title: "API: Saldo, previsão e trajetos"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-188"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Saldo, previsão e trajetos

> **Contexto:** Feature PULSO-FEAT-188 · Épico PULSO-EPIC-025 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/transportService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/transportController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/transportRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/transportSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O sistema deve prever se o VT dura até a próxima recarga (RF-438)
- [ ] O usuário deve poder salvar trajetos com valores diferentes, inclusive integração (RF-440)
- [ ] O usuário deve poder ajustar o saldo informando o valor do cartão (RF-442)
- [ ] O usuário deve poder lançar o que pagou do próprio bolso quando o VT acabar (RF-451)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
