---
card_id: "PULSO-TASK-363"
title: "API: Abastecimento, consumo e quilometragem"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-137"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Abastecimento, consumo e quilometragem

> **Contexto:** Feature PULSO-FEAT-137 · Épico PULSO-EPIC-023 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/vehicleService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/vehicleController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/vehicleRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/vehicleRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/vehicleSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- O consumo só é calculado entre dois tanques cheios
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O sistema deve permitir registrar abastecimentos (litros, valor pago, hodômetro) e calcular consumo médio (km/l) e custo por km rodado (RF-191)
- [ ] O sistema deve permitir atualizar a quilometragem do veículo (RF-254)
- [ ] O sistema deve registrar o tipo de combustível (flex, gasolina, álcool, diesel, GNV, elétrico ou híbrido) (RF-259)
- [ ] O sistema deve indicar se compensa álcool ou gasolina pelo consumo do veículo (RF-270)
- [ ] O sistema deve lembrar o usuário de atualizar a quilometragem (RF-279)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
