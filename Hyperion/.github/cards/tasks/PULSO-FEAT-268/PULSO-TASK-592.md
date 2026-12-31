---
card_id: "PULSO-TASK-592"
title: "API: Resumo do dia e simulação rápida"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-268"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Resumo do dia e simulação rápida

> **Contexto:** Feature PULSO-FEAT-268 · Épico PULSO-EPIC-002 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/dashboardService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/dashboardController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/routes/dashboardRoutes.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- O resumo é montado por regra, com os números do sistema; pode ir por notificação se o usuário ligar
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O painel deve mostrar um resumo do dia, com o que vence, quanto dá para gastar e o que mudou (RF-820)
- [ ] O usuário deve poder receber o resumo do dia por notificação, desligado por padrão (RF-821)
- [ ] O painel deve simular "e se hoje eu gastar", mostrando o efeito no saldo até o salário, sem gravar nada (RF-822)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
