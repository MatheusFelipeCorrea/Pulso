---
card_id: "PULSO-TASK-371"
title: "API: Integrações: viagens, dashboard, insights e assistente"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-141"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Integrações: viagens, dashboard, insights e assistente

> **Contexto:** Feature PULSO-FEAT-141 · Épico PULSO-EPIC-023 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/vehicleService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/vehicleController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/vehicleRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/vehicleRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/vehicleSchemas.js` (NOVO — CRIAR)

**O que fazer**

- Expor um resumo do veículo para Início, Insights, Viagens e Assistente
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O módulo de Viagens deve estimar o combustível pelo consumo do veículo do usuário (RF-264)
- [ ] O assistente deve registrar abastecimentos em linguagem natural (ex.: "abasteci 150 com 28 litros, 45.300 km") (RF-267)
- [ ] O sistema deve exibir custo do mês e próxima manutenção no dashboard e nos insights, alertando quando o consumo piorar (RF-268)
- [ ] O sistema deve permitir dividir o custo de uma carona ou viagem com o grupo (RF-271)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
