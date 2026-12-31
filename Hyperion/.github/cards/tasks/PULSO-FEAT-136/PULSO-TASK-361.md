---
card_id: "PULSO-TASK-361"
title: "API: Custos e custo real por mês"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-136"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Custos e custo real por mês

> **Contexto:** Feature PULSO-FEAT-136 · Épico PULSO-EPIC-023 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/vehicleService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/vehicleController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/vehicleRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/vehicleRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/vehicleSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- O gasto do veículo é uma transação marcada; nunca duas gravações do mesmo valor
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O sistema deve permitir registrar despesas do veículo por tipo (combustível, manutenção, seguro, IPVA, licenciamento, estacionamento, multas, financiamento) (RF-189)
- [ ] O sistema deve calcular o custo mensal médio do veículo, consolidando a média histórica de gastos recorrentes somada à depreciação mensal estimada (RF-190)
- [ ] O sistema deve estimar o IPVA anual com base no valor FIPE e na alíquota do estado do usuário (RF-192)
- [ ] O sistema deve permitir informar valor de compra, IPVA e seguro de um veículo que o usuário já possui (RF-253)
- [ ] O sistema deve permitir marcar o veículo em um gasto de Transações ou do cartão, sem lançar duas vezes (RF-256)
- [ ] Os dados de veículos devem entrar no download dos dados e na exclusão da conta (RF-257)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
