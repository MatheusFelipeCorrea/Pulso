---
card_id: "PULSO-TASK-395"
title: "API: Ajustes do painel"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-153"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Ajustes do painel

> **Contexto:** Feature PULSO-FEAT-153 · Épico PULSO-EPIC-002 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/dashboardService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/dashboardController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/routes/dashboardRoutes.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Nota de saúde com pesos: sobra 25, contas em dia 25, limites 20, reserva 20 e metas 10; Excelente a partir de 85
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] Sem dados suficientes, a saúde financeira deve informar isso em vez de exibir uma nota (RF-314)
- [ ] Um alerta de orçamento fechado deve voltar quando outra categoria atingir o limite ou quando o alerta piorar (RF-315)
- [ ] As metas ativas e a saúde financeira devem considerar todas as metas, mesmo que o painel mostre apenas parte (RF-316)
- [ ] O gráfico por categoria deve incluir "Sem categoria", batendo com o total de despesas (RF-317)
- [ ] Percentuais sempre no formato brasileiro (66,7%)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
