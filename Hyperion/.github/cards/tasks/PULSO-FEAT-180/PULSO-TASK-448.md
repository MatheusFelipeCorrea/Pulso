---
card_id: "PULSO-TASK-448"
title: "API: Voz e personalidade"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-180"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Voz e personalidade

> **Contexto:** Feature PULSO-FEAT-180 · Épico PULSO-EPIC-015 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/chatbot/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/chatbotController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/chatbotSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Voz transcrita no navegador quando houver suporte; o áudio não é guardado
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O usuário deve poder lançar um gasto por voz (RF-406)
- [ ] O usuário deve poder escolher o jeito do assistente (RF-407)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
