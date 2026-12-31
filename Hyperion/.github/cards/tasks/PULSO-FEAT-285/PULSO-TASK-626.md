---
card_id: "PULSO-TASK-626"
title: "API: Preços: o que subiu e onde é mais barato"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-285"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Preços: o que subiu e onde é mais barato

> **Contexto:** Feature PULSO-FEAT-285 · Épico PULSO-EPIC-030 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/groceriesService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/groceriesController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/groceriesRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/index.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/groceriesRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/groceriesSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Histórico de preço por item e loja, sempre do próprio usuário
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O sistema deve mostrar os itens que ficaram mais caros (RF-868)
- [ ] O sistema deve comparar o total da lista entre as lojas em que o usuário já comprou (RF-869)
- [ ] O usuário deve poder guardar "o de sempre" e colocar tudo na lista de uma vez (RF-870)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
