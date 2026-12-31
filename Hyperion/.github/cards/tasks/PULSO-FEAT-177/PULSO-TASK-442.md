---
card_id: "PULSO-TASK-442"
title: "API: Respostas com os dados certos"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-177"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Respostas com os dados certos

> **Contexto:** Feature PULSO-FEAT-177 · Épico PULSO-EPIC-015 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/chatbot/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/chatbotController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/chatbotSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- A IA só entende a pergunta e escolhe a consulta; quem soma é o sistema
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O assistente deve responder sobre qualquer período, categoria ou estabelecimento, buscando os dados de cada pergunta (RF-395)
- [ ] Sem a IA, as respostas por regras devem respeitar o período perguntado (RF-396)
- [ ] A IA continua recebendo só dados do próprio usuário
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
