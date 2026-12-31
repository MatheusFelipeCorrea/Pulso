---
card_id: "PULSO-TASK-558"
title: "API: Planejamento de compra fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-236"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Planejamento de compra fase 2

> **Contexto:** Feature PULSO-FEAT-236 · Épico PULSO-EPIC-010 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/purchasePlanningService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/purchasePlanningController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/purchasePlanningRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/purchasePlanningSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O casal ou a casa devem poder compartilhar a lista de compras (RF-689)
- [ ] O usuário deve poder criar uma lista de presentes com datas (RF-690)
- [ ] O sistema deve lembrar de épocas boas para comprar (RF-691)
- [ ] O usuário deve poder agrupar itens em um conjunto com total (RF-692)
- [ ] O usuário deve poder avaliar depois se a compra valeu a pena (RF-693)
- [ ] O item deve poder mostrar o preço em horas de trabalho (RF-694)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
