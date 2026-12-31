---
card_id: "PULSO-TASK-381"
title: "API: Contas fixas e quem paga"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-146"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Contas fixas e quem paga

> **Contexto:** Feature PULSO-FEAT-146 · Épico PULSO-EPIC-024 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/householdService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/householdController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/householdRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/householdRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/householdSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- A conta fixa vira conta agendada de quem paga
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O sistema deve permitir cadastrar despesas fixas/recorrentes compartilhadas (aluguel, mercado, contas), que aparecem todo mês já rateadas entre os membros, para confirmar o pagamento (RF-178)
- [ ] O sistema deve permitir definir quem paga cada conta e avisar essa pessoa (RF-283)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
