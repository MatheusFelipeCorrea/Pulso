---
card_id: "PULSO-TASK-347"
title: "API: Compras e parcelas"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-129"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Compras e parcelas

> **Contexto:** Feature PULSO-FEAT-129 · Épico PULSO-EPIC-022 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/cardService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/cardController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/cardRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/cardRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/cardSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Parcelas geradas em centavos inteiros; a última recebe a diferença para fechar o total
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] Parcelas futuras geradas sozinhas, com os centavos somando o valor total
- [ ] Cadastrar parcelamento em andamento a partir da parcela atual
- [ ] Editar, cancelar e estornar, avisando o que muda nas parcelas
- [ ] Mover uma compra para outra fatura
- [ ] Compra em moeda estrangeira (segunda fase)
- [ ] Filtrar e buscar por cartão em Transações e Relatórios, inclusive na exportação
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
