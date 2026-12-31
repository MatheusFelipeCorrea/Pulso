---
card_id: "PULSO-TASK-646"
title: "API: Preço: receita, taxas e equipamento"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-295"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Preço: receita, taxas e equipamento

> **Contexto:** Feature PULSO-FEAT-295 · Épico PULSO-EPIC-032 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/sideIncomeService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/sideIncomeController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/sideIncomeRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/index.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/sideIncomeRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/sideIncomeSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Receita com ingredientes e rendimento; avisar quando o ingrediente subir no Mercado
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O usuário deve poder montar a receita de um produto e calcular o custo por unidade (RF-902)
- [ ] O sistema deve sugerir o preço a partir de custo, tempo e folga (RF-903)
- [ ] O sistema deve mostrar quanto sobra em cada forma de receber, com taxas informadas pelo usuário (RF-904)
- [ ] O sistema deve calcular em quantas vendas um equipamento se paga (RF-905)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
