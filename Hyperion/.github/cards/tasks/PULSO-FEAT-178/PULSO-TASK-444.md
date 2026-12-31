---
card_id: "PULSO-TASK-444"
title: "API: Agir pelo chat"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-178"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Agir pelo chat

> **Contexto:** Feature PULSO-FEAT-178 · Épico PULSO-EPIC-015 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/chatbot/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/chatbotController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/chatbotSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Toda ação devolve uma prévia e só grava com a confirmação
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O usuário deve poder corrigir e apagar lançamentos pelo chat, com confirmação (RF-397)
- [ ] O usuário deve poder criar orçamento, meta e recorrência pelo chat, com confirmação (RF-400)
- [ ] O assistente deve simular o efeito de cortes de gasto ao longo dos meses (RF-401)
- [ ] O assistente deve sugerir perguntas seguintes depois de cada resposta (RF-402)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
