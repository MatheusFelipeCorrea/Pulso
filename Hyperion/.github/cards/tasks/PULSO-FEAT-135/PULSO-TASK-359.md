---
card_id: "PULSO-TASK-359"
title: "API: Veículos: cadastro e valor FIPE"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-135"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Veículos: cadastro e valor FIPE

> **Contexto:** Feature PULSO-FEAT-135 · Épico PULSO-EPIC-023 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/vehicleService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/vehicleController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/vehicleRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/vehicleRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/vehicleSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Consultar a FIPE pelo servidor, com cache por mês de referência
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O sistema deve permitir cadastrar um veículo (marca, modelo, ano e versão via FIPE; placa e apelido opcionais) (RF-185)
- [ ] O sistema deve buscar e exibir o valor FIPE atual do veículo cadastrado (RF-186)
- [ ] O sistema deve registrar o histórico mensal do valor FIPE e exibir a curva de desvalorização do veículo ao longo do tempo (RF-187)
- [ ] O sistema deve estimar a depreciação projetada (quanto o veículo deve valer em 12/24/36 meses) com base na tendência do histórico FIPE (RF-188)
- [ ] O sistema deve aceitar carros e motos, mais de um veículo por usuário, e permitir marcar como vendido (RF-255)
- [ ] O sistema deve avisar todo mês quanto o valor FIPE do veículo mudou (RF-260)
- [ ] Buscar veículo zero ou usado por marca, modelo, ano, km e preço, em vez de lista fixa
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
