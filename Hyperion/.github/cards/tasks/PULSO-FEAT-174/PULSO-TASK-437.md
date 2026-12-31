---
card_id: "PULSO-TASK-437"
title: "API: Recursos da fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-174"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Recursos da fase 2

> **Contexto:** Feature PULSO-FEAT-174 · Épico PULSO-EPIC-005 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/viagemService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/moedaService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/viagemController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/viagemRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/viagemSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O usuário deve poder montar um roteiro dia a dia (RF-391)
- [ ] O usuário deve poder registrar a moeda já comprada e ver o preço médio (RF-392)
- [ ] O usuário deve poder comparar destinos lado a lado (RF-393)
- [ ] O sistema deve mostrar as parcelas da viagem que ainda vencem (RF-394)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
