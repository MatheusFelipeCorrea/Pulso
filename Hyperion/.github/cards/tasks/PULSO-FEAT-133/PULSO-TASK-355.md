---
card_id: "PULSO-TASK-355"
title: "API: Assinaturas e custo do cartão"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-133"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Assinaturas e custo do cartão

> **Contexto:** Feature PULSO-FEAT-133 · Épico PULSO-EPIC-022 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/cardService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/cardController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/cardRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/cardRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/cardSchemas.js` (NOVO — CRIAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] Assinatura aparece todo mês para confirmar, nada é lançado sozinho (primeira fase)
- [ ] Total de assinaturas por mês e por ano
- [ ] Anuidade, juros e IOF separados, com o custo anual
- [ ] Cashback e pontos anotados à mão
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
