---
card_id: "PULSO-TASK-556"
title: "API: Custos e pós-compra"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-235"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Custos e pós-compra

> **Contexto:** Feature PULSO-FEAT-235 · Épico PULSO-EPIC-010 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/purchasePlanningService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/purchasePlanningController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/purchasePlanningRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/purchasePlanningSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- A nota fiscal é dado pessoal: só o dono pode abrir; arquivo em endereço privado
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O item deve aceitar vários preços e lojas, com histórico (RF-679)
- [ ] O item deve aceitar custos extras, como frete e instalação (RF-680)
- [ ] O usuário deve poder abater do valor a venda do item antigo (RF-683)
- [ ] O item deve aceitar custos posteriores, como assinatura e seguro (RF-686)
- [ ] O usuário deve poder guardar a nota fiscal e ser avisado antes do fim da garantia (RF-687)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
