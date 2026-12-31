---
card_id: "PULSO-TASK-658"
title: "API: Planejar: comparar e simular"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-301"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Planejar: comparar e simular

> **Contexto:** Feature PULSO-FEAT-301 · Épico PULSO-EPIC-033 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/investmentService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/investmentController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/investmentRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/index.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/investmentRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/investmentSchemas.js` (NOVO — CRIAR)

**O que fazer**

- Contas em serviço puro, com testes de imposto por prazo e por data de emissão
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O sistema deve comparar CDB com LCI ou LCA depois do imposto (RF-923)
- [ ] O sistema deve calcular quanto guardar por mês para chegar a um valor (RF-924)
- [ ] O sistema deve simular o futuro com aportes e juros, avisando que não é promessa (RF-925)
- [ ] O sistema deve mostrar como teria rendido o mesmo dinheiro em cada lugar (RF-926)
- [ ] O usuário deve poder definir quanto quer em ações e ver o quanto falta (RF-927)
- [ ] O sistema deve comparar quitar uma dívida com investir (RF-928)
- [ ] O sistema deve mostrar em reais quanto o banco cobra de taxa (RF-929)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
