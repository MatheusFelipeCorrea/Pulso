---
card_id: "PULSO-TASK-345"
title: "API: Cartões: cadastro e limite"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-128"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Cartões: cadastro e limite

> **Contexto:** Feature PULSO-FEAT-128 · Épico PULSO-EPIC-022 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/cardService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/cardController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/cardRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/cardRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/cardSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Tabela nova de cartões com fechamento, vencimento e limite guardados por vigência, para mudança não mexer em fatura passada
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] Cadastrar e editar cartão com nome, limite, dia de fechamento e dia de vencimento
- [ ] Ter mais de um cartão e arquivar sem perder o histórico
- [ ] Limite disponível desconta a fatura aberta e as parcelas futuras
- [ ] Identificar o cartão adicional ou quem fez a compra (segunda fase)
- [ ] Mudar fechamento, vencimento ou limite não altera faturas passadas
- [ ] Cartões entram no download dos dados e na exclusão da conta
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
