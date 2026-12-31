---
card_id: "PULSO-TASK-590"
title: "API: Ajuda, telas vazias e busca"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-256"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Ajuda, telas vazias e busca

> **Contexto:** Feature PULSO-FEAT-256 · Épico PULSO-EPIC-027 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/onboardingService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/onboardingController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/onboardingRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/onboardingSchemas.js` (NOVO — CRIAR)

**O que fazer**

- Busca única por lançamentos, metas, contas, pessoas e telas, só do próprio usuário
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] Telas vazias devem indicar o primeiro passo (RF-814)
- [ ] O sistema deve ter ajuda com perguntas frequentes (RF-815)
- [ ] O usuário deve poder buscar lançamentos, metas e dívidas em um só lugar (RF-819)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
