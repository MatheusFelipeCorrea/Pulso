---
card_id: "PULSO-EPIC-022"
title: "Cartão de Crédito e Faturas"
status: "Backlog"
type: "Epic"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
  - "UX / UI"
  - "Banco de Dados"
---

# [EPIC] Cartão de Crédito e Faturas

> **Contexto:** nada do Módulo 21 existe hoje. O calendário só tem lembretes manuais de fatura e parcelamento; o planejamento de compra e o assistente apenas simulam.

**Refs:** RF-161 a RF-168 · RF-228 a RF-251

## ⚠️ Regras gerais

- Cada parcela conta como gasto no mês da fatura em que cai; pagar a fatura não é um novo gasto
- O parcelado consome o limite pelo valor total
- Compra no dia do fechamento vai para a fatura seguinte
- A sobra de centavos vai na primeira parcela
- Fechamento no dia 31 usa o último dia nos meses mais curtos
- Estorno de compra já paga vira crédito na próxima fatura
- Cartão com histórico é arquivado, não apagado
- Passar do limite gera aviso, mas não impede o registro
- Sem Open Banking ou Open Finance
- Dinheiro sempre em decimal; cada pessoa só acessa os próprios dados

## ✅ Decidido com o PO

- Enquanto a fatura está aberta, a compra entra nela; depois de fechada, vai para a seguinte, como no banco
- A parcela conta como gasto no mês do **vencimento** da fatura
- As parcelas entram nos gastos por categoria, sem um saldo "cartão" separado

## 🗺️ Fases

1. FEAT-128 → 129 → 130 → 131 → 132, mais a assinatura mensal da FEAT-133
2. Restante da FEAT-133, FEAT-134, antecipação de parcelas, moeda estrangeira, cartão adicional e qual cartão usar hoje

## 🔗 Sub-issues

- PULSO-FEAT-128 — Cartões: cadastro e limite
- PULSO-FEAT-129 — Compras e parcelas
- PULSO-FEAT-130 — Faturas: fechamento, pagamento e conferência
- PULSO-FEAT-131 — Planejamento: próximas faturas, meta e alertas
- PULSO-FEAT-132 — Compra dividida com outras pessoas
- PULSO-FEAT-133 — Assinaturas e custo do cartão
- PULSO-FEAT-134 — Importar fatura e registrar pelo assistente
