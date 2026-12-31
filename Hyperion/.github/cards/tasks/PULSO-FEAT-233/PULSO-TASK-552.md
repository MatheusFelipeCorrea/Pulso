---
card_id: "PULSO-TASK-552"
title: "API: Comprar de verdade"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-233"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Comprar de verdade

> **Contexto:** Feature PULSO-FEAT-233 · Épico PULSO-EPIC-010 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/purchasePlanningService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/purchasePlanningController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/purchasePlanningRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/purchasePlanningSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- A compra gera o lançamento ou as parcelas e guarda o elo para poder desfazer
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] Ao marcar como comprado, o usuário deve informar preço real, data, recurso, forma de pagamento e parcelas (RF-670)
- [ ] O usuário deve poder desfazer uma compra, voltando o item à lista (RF-675)
- [ ] A compra no cartão deve gerar as parcelas nas faturas (RF-682)
- [ ] O sistema deve avisar o prazo de arrependimento e permitir registrar a devolução (RF-688)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
