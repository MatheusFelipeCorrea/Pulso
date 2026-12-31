---
card_id: "PULSO-TASK-648"
title: "API: Negócio: caixa, MEI, estoque e datas"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-296"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Negócio: caixa, MEI, estoque e datas

> **Contexto:** Feature PULSO-FEAT-296 · Épico PULSO-EPIC-032 · API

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

- O caixa do negócio é um recurso separado; "me pagar" é uma transferência para o Dinheiro
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O usuário deve poder separar o caixa do negócio do próprio dinheiro e se pagar (RF-906)
- [ ] O sistema deve acompanhar o total vendido no ano contra o limite do MEI (RF-907)
- [ ] O usuário deve poder ligar o lembrete do boleto do MEI, com valor informado (RF-908)
- [ ] O sistema deve mostrar o que rende mais e menos por hora (RF-909)
- [ ] O usuário deve poder controlar o estoque e mandar o que falta para a lista do Mercado (RF-910)
- [ ] O sistema deve lembrar de datas boas para vender, com as vendas do ano anterior (RF-911)
- [ ] O sistema deve comparar a renda extra com o pacote completo do trabalho (RF-912)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
