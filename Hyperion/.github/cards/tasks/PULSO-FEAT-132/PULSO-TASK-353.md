---
card_id: "PULSO-TASK-353"
title: "API: Compra dividida com outras pessoas"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-132"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Compra dividida com outras pessoas

> **Contexto:** Feature PULSO-FEAT-132 · Épico PULSO-EPIC-022 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/cardService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/cardController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/cardRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/cardRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/cardSchemas.js` (NOVO — CRIAR)

**O que fazer**

- Cada parcela dividida cria a cobrança em Dívidas com o mesmo vencimento da fatura
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] Escolher as pessoas e o valor de cada uma
- [ ] Cada parcela gera a cobrança correspondente em Dívidas
- [ ] Cancelar ou estornar a compra ajusta as cobranças em aberto
- [ ] A parte dos outros não conta como gasto meu
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
