---
card_id: "PULSO-TASK-644"
title: "API: Pedidos, clientes e proposta"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-294"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Pedidos, clientes e proposta

> **Contexto:** Feature PULSO-FEAT-294 · Épico PULSO-EPIC-032 · API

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

- Encomenda com sinal e saldo; cliente fixo vira conta que se repete, a confirmar
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O usuário deve poder anotar encomendas com data, sinal e quanto falta receber (RF-895)
- [ ] As encomendas devem poder aparecer no Calendário (RF-896)
- [ ] O sistema deve avaliar se um pedido com desconto vale a pena pelo valor da hora (RF-897)
- [ ] O sistema deve mostrar os clientes, quem sumiu e quem costuma atrasar, só para o usuário (RF-898)
- [ ] O usuário deve poder cadastrar clientes que pagam todo mês (RF-899)
- [ ] O usuário deve poder gerar uma proposta em PDF, com validade (RF-900)
- [ ] O usuário deve poder informar as horas livres da semana e ver se cabe mais um pedido (RF-901)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
