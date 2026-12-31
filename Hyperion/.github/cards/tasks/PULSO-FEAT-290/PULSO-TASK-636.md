---
card_id: "PULSO-TASK-636"
title: "API: Tudo que é seu"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-290"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Tudo que é seu

> **Contexto:** Feature PULSO-FEAT-290 · Épico PULSO-EPIC-031 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/netWorthService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/netWorthController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/netWorthRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/index.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/netWorthRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/netWorthSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Soma saldos, guardado, investimentos e bens, menos dívidas
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O sistema deve mostrar o que o usuário tem e o que deve, com o total (RF-880)
- [ ] O usuário deve poder incluir bens com valor informado (RF-881)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
