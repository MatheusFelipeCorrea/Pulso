---
card_id: "PULSO-TASK-246"
title: "Blocos: evolução do saldo e maiores gastos do período"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-101"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Blocos: evolução do saldo e maiores gastos do período

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-101. Blocos 3 e 4 do protótipo.

## 🛠️ Implementação

### `web/src/components/features/reports/BalanceEvolutionChart/BalanceEvolutionChart.jsx` (EXISTENTE, vazio — MODIFICAR)
- Área com gradiente roxo + pontos; seletor "Exibir: Saldo do mês / Saldo acumulado"; linha de referência tracejada no zero; trecho negativo em vermelho

### `web/src/components/features/reports/ReportTopExpenses.jsx` (NOVO — CRIAR)
- Tabela top 5: posição, ícone da categoria + descrição, valor, badge da categoria, data `dd/MM`; vira lista em cards no mobile
- "Ver todos os gastos" → `/transactions?tipo=DESPESA&inicio=…&fim=…`

### `web/src/pages/TransactionsPage.jsx` (EXISTENTE — MODIFICAR)
- Ler `tipo`, `inicio` e `fim` da URL (`useSearchParams`) para aplicar os filtros iniciais; sem parâmetros, comportamento atual inalterado

## ✅ Critérios de Aceite

- Alternar o modo do saldo não faz nova requisição (os dois vêm no resumo)
- Link "Ver todos os gastos" abre Transações já filtrada
- Testes do gráfico (modo) e da tabela (vazio e com dados)

## 📋 Resumo

### ✅ Concluído
- `BalanceEvolutionChart` com alternância "Do mês"/"Acumulado" sem nova requisição, linha em R$ 0 e trecho negativo em vermelho
- `ReportTopExpenses` em lista compacta (posição, ícone, categoria, data, recurso e barra proporcional) e link "Ver todos" para `/transactions?tipo=DESPESA&inicio=&fim=`
- `TransactionsPage` lê `tipo`, `inicio` e `fim` da URL (`filtrosTransacaoFromSearchParams`); sem parâmetros, o comportamento não muda

### ⏳ Pendente
- Nada
