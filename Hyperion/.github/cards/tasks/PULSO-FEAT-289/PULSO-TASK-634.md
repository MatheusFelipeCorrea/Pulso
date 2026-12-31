---
card_id: "PULSO-TASK-634"
title: "API: E se?"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-289"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: E se?

> **Contexto:** Feature PULSO-FEAT-289 · Épico PULSO-EPIC-031 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/whatIfService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/whatIfController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/whatIfRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/index.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/whatIfRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/whatIfSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Usa o serviço único de previsão com ajustes temporários; ideias salvas guardam só os ajustes
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O usuário deve poder simular mudanças de renda, moradia, emprego e gastos e ver o ano à frente (RF-877)
- [ ] A simulação não deve alterar nenhum dado financeiro (RF-878)
- [ ] O usuário deve poder guardar ideias e comparar duas delas (RF-879)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
