---
card_id: "PULSO-TASK-664"
title: "API: Imposto de Renda e me explica do zero"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-304"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Imposto de Renda e me explica do zero

> **Contexto:** Feature PULSO-FEAT-304 · Épico PULSO-EPIC-033 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/investmentService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/investmentController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/investmentRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/index.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/investmentRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/investmentSchemas.js` (NOVO — CRIAR)

**O que fazer**

- Lista por grupo e código, com o saldo no último dia do ano
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O sistema deve montar a lista de bens para o Imposto de Renda, avisando que é uma ajuda (RF-941)
- [ ] O sistema deve explicar os tipos de investimento em linguagem simples, sem recomendar (RF-942)
- [ ] O sistema deve comemorar marcos de valor guardado (RF-943)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
