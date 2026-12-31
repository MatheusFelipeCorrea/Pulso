---
card_id: "PULSO-TASK-401"
title: "API: Entender e agir"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-156"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Entender e agir

> **Contexto:** Feature PULSO-FEAT-156 · Épico PULSO-EPIC-002 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/dashboardService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/dashboardController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/routes/dashboardRoutes.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] A saúde financeira deve explicar o que soma e tira pontos e sugerir como melhorar (RF-323)
- [ ] Usuário sem dados deve ver os primeiros passos no lugar de gráficos vazios (RF-324)
- [ ] Clicar em uma categoria do gráfico deve abrir as transações dela no mês (RF-325)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
