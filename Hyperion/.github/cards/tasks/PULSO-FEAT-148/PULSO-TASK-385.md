---
card_id: "PULSO-TASK-385"
title: "API: Orçamento, metas, caixinha e resumo"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-148"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Orçamento, metas, caixinha e resumo

> **Contexto:** Feature PULSO-FEAT-148 · Épico PULSO-EPIC-024 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/householdService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/householdController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/householdRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/householdRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/householdSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- A caixinha tem saldo próprio, fora do saldo de cada pessoa
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O sistema deve exibir uma visão consolidada do orçamento familiar, preservando a privacidade dos dados individuais de cada membro (RF-177)
- [ ] O sistema deve permitir metas compartilhadas do espaço (RF-285)
- [ ] O sistema deve permitir uma caixinha comum, com aportes e gastos (RF-294)
- [ ] O sistema deve exibir quanto a casa custa no mês por categoria, comparado com o anterior, e quem contribuiu com quanto (RF-297)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
