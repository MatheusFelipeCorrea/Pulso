---
card_id: "PULSO-TASK-373"
title: "API: Dossiê de venda, trabalho e veículo compartilhado"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-142"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Dossiê de venda, trabalho e veículo compartilhado

> **Contexto:** Feature PULSO-FEAT-142 · Épico PULSO-EPIC-023 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/vehicleService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/vehicleController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/vehicleRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/vehicleRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/vehicleSchemas.js` (NOVO — CRIAR)

**O que fazer**

- PDF gerado sem placa nem dado pessoal, salvo se o usuário incluir
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O sistema deve gerar um PDF com o histórico de manutenções para a venda do veículo (RF-273)
- [ ] O sistema deve comparar o ganho com o custo por km para quem usa o veículo no trabalho (RF-274)
- [ ] O sistema deve permitir dividir os custos de um veículo compartilhado (RF-275)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
