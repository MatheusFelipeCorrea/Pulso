---
card_id: "PULSO-TASK-399"
title: "API: Olhando para a frente"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-155"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Olhando para a frente

> **Contexto:** Feature PULSO-FEAT-155 · Épico PULSO-EPIC-002 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/dashboardService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/dashboardController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/routes/dashboardRoutes.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Usar a mesma previsão do Calendário, para as duas telas nunca discordarem
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O painel deve informar quanto o usuário pode gastar por dia até o fim do mês, descontando as contas a vencer (RF-319)
- [ ] O painel deve listar os vencimentos dos próximos 7 dias (dívidas, recorrentes e lembretes), com opção de marcar como pago (RF-320)
- [ ] O painel deve projetar o saldo de fim de mês a partir do ritmo atual (RF-321)
- [ ] O painel deve comparar o gasto do mês com o do mês anterior na mesma data (RF-322)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
