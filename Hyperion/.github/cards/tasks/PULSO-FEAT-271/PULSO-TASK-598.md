---
card_id: "PULSO-TASK-598"
title: "API: Rotina da casa, aluguel e consumo"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-271"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Rotina da casa, aluguel e consumo

> **Contexto:** Feature PULSO-FEAT-271 · Épico PULSO-EPIC-024 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/householdService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/householdController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/householdRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/householdRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/householdSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Tarefas, contrato e leituras em tabelas do espaço
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] A casa deve ter um rodízio de tarefas, com a vez de cada pessoa (RF-829)
- [ ] A casa deve ter uma lista de manutenções com data e lembrete (RF-830)
- [ ] A casa deve guardar o contrato de aluguel, com vencimento e estimativa de reajuste (RF-831)
- [ ] A casa deve mostrar o consumo de luz, água e gás mês a mês (RF-832)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
