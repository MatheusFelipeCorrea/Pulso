---
card_id: "PULSO-TASK-474"
title: "API: Novas análises"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-193"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Novas análises

> **Contexto:** Feature PULSO-FEAT-193 · Épico PULSO-EPIC-018 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/reportService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/reportPeriodService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/reportController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/reportSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Uma consulta só por período, para a tela não fazer dez chamadas
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O relatório deve mostrar uma tabela de categorias por mês (RF-458)
- [ ] O relatório deve mostrar o ranking de estabelecimentos ou descrições com mais gasto (RF-459)
- [ ] O relatório deve separar gastos fixos de variáveis (RF-460)
- [ ] O relatório deve mostrar a evolução do patrimônio (saldo mais guardado, menos dívidas) (RF-461)
- [ ] O relatório deve mostrar a taxa de poupança por mês (RF-467)
- [ ] O relatório deve comparar o orçado com o gasto em cada mês (RF-468)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
