---
card_id: "PULSO-TASK-582"
title: "API: Saldos e extrato no primeiro acesso"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-252"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Saldos e extrato no primeiro acesso

> **Contexto:** Feature PULSO-FEAT-252 · Épico PULSO-EPIC-027 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/onboardingService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/onboardingController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/onboardingRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/onboardingSchemas.js` (NOVO — CRIAR)

**O que fazer**

- O extrato e o saldo digitado nunca somam duas vezes
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O sistema deve permitir informar o saldo inicial atual por recurso (dinheiro, poupança, VA, VR, VT) manualmente (RF-152)
- [ ] O onboarding deve permitir importar extratos (banco, VA, VR, VT), informar saldos manualmente, combinar os dois ou pular a etapa (RF-154)
- [ ] O sistema deve sugerir renda, contas fixas e assinaturas a partir do extrato importado (RF-797)
- [ ] Ao começar pelo extrato, o saldo do arquivo deve ser o saldo atual, sem somar os lançamentos de novo (RF-804)
- [ ] Se o saldo digitado for diferente do saldo do extrato, o sistema deve mostrar a diferença para o usuário escolher (RF-805)
- [ ] Se o extrato terminar antes de hoje, o sistema deve perguntar o saldo atual e registrar um ajuste (RF-806)
- [ ] Uma renda que já esteja no extrato do mês não deve ser pedida para confirmação de novo (RF-807)
- [ ] O primeiro mês incompleto não deve gerar alerta nem comparação como se fosse um mês cheio (RF-808)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
