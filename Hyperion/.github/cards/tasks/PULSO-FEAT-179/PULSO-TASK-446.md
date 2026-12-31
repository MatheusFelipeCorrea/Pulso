---
card_id: "PULSO-TASK-446"
title: "API: Assistente presente e personalizado"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-179"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Assistente presente e personalizado

> **Contexto:** Feature PULSO-FEAT-179 · Épico PULSO-EPIC-015 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/chatbot/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/chatbotController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/chatbotSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- O que o Pulsinho lembra fica em tabela própria, apagável item por item
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O assistente deve conhecer cartão, veículos, casa, viagens e contas agendadas (RF-398)
- [ ] As respostas devem poder mostrar gráficos e tabelas (RF-399)
- [ ] O assistente deve poder ser aberto em qualquer tela, sabendo o contexto dela (RF-403)
- [ ] O assistente deve lembrar preferências, que o usuário pode ver e apagar (RF-404)
- [ ] O assistente deve explicar termos financeiros usando os números do usuário (RF-405)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
