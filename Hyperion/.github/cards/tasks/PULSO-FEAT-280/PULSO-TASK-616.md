---
card_id: "PULSO-TASK-616"
title: "API: Férias, 13º e salário ano a ano"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-280"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Férias, 13º e salário ano a ano

> **Contexto:** Feature PULSO-FEAT-280 · Épico PULSO-EPIC-029 · API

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

- Cálculo em um serviço puro, com testes por faixa e por data de admissão
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O sistema deve estimar quanto o usuário recebe de férias, inclusive vendendo dias (RF-854)
- [ ] O sistema deve estimar as duas parcelas do 13º e perguntar para onde vai o dinheiro (RF-855)
- [ ] O sistema deve guardar o histórico do salário e comparar com a inflação (RF-856)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
