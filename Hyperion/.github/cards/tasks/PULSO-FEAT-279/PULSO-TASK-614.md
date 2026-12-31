---
card_id: "PULSO-TASK-614"
title: "API: Quanto o trabalho paga e próximo pagamento"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-279"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Quanto o trabalho paga e próximo pagamento

> **Contexto:** Feature PULSO-FEAT-279 · Épico PULSO-EPIC-029 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/workService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/workController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/workRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/index.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/workRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/workSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Reaproveita as fontes de renda do onboarding
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O sistema deve somar salário e vales e mostrar o valor por hora trabalhada (RF-851)
- [ ] O sistema deve mostrar o próximo pagamento, com a data em dia útil (RF-852)
- [ ] O usuário deve poder alternar entre CLT, estágio e PJ ou freela, sem perder dados (RF-853)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
