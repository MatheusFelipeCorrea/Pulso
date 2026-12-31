---
card_id: "PULSO-TASK-606"
title: "API: Ônibus, aplicativo ou carro"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-275"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Ônibus, aplicativo ou carro

> **Contexto:** Feature PULSO-FEAT-275 · Épico PULSO-EPIC-025 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/transportService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/transportController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/transportRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/transportSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Usar o custo por km do veículo, quando houver
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O sistema deve comparar o custo do mês de ir de ônibus, de aplicativo ou de carro (RF-839)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
