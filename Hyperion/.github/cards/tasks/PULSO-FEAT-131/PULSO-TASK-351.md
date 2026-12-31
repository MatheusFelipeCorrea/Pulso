---
card_id: "PULSO-TASK-351"
title: "API: Planejamento: próximas faturas, meta e alertas"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-131"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Planejamento: próximas faturas, meta e alertas

> **Contexto:** Feature PULSO-FEAT-131 · Épico PULSO-EPIC-022 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/cardService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/cardController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/cardRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/cardRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/cardSchemas.js` (NOVO — CRIAR)

**O que fazer**

- Projeção de 12 faturas calculada a partir das parcelas e assinaturas já conhecidas
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] Gráfico das próximas 12 faturas e fim de cada parcelamento
- [ ] Meta de gasto por fatura
- [ ] Vencimento no calendário financeiro
- [ ] Alertas de fechamento, vencimento, limite e meta
- [ ] Melhor dia de compra
- [ ] Renda do mês comprometida com faturas, inclusive nos insights
- [ ] Qual cartão dá mais prazo hoje (segunda fase)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
