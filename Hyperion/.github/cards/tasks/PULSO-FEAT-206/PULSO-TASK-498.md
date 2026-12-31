---
card_id: "PULSO-TASK-498"
title: "API: Entrada segura e avisos"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-206"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Entrada segura e avisos

> **Contexto:** Feature PULSO-FEAT-206 · Épico PULSO-EPIC-008 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/grupoService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/grupoController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/grupoRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/grupoSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Código de convite novo com 8 caracteres e bloqueio de quem foi removido
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [x] Código de convite novo quando alguém é removido (RF-523)
- [ ] O admin deve aprovar quem pede para entrar no grupo (RF-524)
- [ ] Cada membro deve poder escolher quais avisos do grupo receber (RF-537)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
