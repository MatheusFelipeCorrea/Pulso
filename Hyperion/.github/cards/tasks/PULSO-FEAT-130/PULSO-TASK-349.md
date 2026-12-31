---
card_id: "PULSO-TASK-349"
title: "API: Faturas: fechamento, pagamento e conferência"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-130"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Faturas: fechamento, pagamento e conferência

> **Contexto:** Feature PULSO-FEAT-130 · Épico PULSO-EPIC-022 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/cardService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/cardController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/cardRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/cardRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/cardSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Pagar fatura é transferência do recurso para o cartão: não conta como gasto de novo
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] Compra no dia do fechamento cai na fatura seguinte
- [ ] Pagar debita o recurso escolhido sem contar o gasto de novo
- [ ] Pagamento parcial leva o restante adiante, com juros digitados
- [ ] Conferir marcando compras e comparando com o total do banco
- [ ] Antecipar parcelas (segunda fase)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
