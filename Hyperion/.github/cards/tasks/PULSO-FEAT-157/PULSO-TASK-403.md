---
card_id: "PULSO-TASK-403"
title: "API: Personalização e evolução"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-157"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Personalização e evolução

> **Contexto:** Feature PULSO-FEAT-157 · Épico PULSO-EPIC-002 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/dashboardService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/dashboardController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/routes/dashboardRoutes.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Ordem e blocos escondidos ficam nas preferências do usuário
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O usuário deve poder esconder e reordenar os blocos do painel (RF-326)
- [ ] O painel deve exibir a evolução da saúde financeira e do saldo nos últimos meses (RF-327)
- [ ] O painel deve exibir os destaques do mês, com o que mais mudou em relação ao anterior (RF-328)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
