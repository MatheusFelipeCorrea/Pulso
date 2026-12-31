---
card_id: "PULSO-TASK-640"
title: "API: Vender: produtos, vendas e fiado"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-292"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Vender: produtos, vendas e fiado

> **Contexto:** Feature PULSO-FEAT-292 · Épico PULSO-EPIC-032 · API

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

- Produto, venda e fiado em tabelas próprias; a venda paga cria a receita no recurso ou no caixa do negócio
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O usuário deve poder escolher como trabalha (comida, serviço, revenda ou aula), e a tela se adapta (RF-886)
- [ ] O usuário deve poder cadastrar o que vende, com preço, custo e tempo (RF-887)
- [ ] O usuário deve poder registrar uma venda paga ou fiado, com opção de desfazer (RF-888)
- [ ] O sistema deve mostrar quanto sobrou de verdade e quanto rende a hora, comparada à do trabalho (RF-889)
- [ ] O usuário deve poder definir uma meta do mês e ver quantas vendas faltam (RF-890)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
