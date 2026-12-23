---
card_id: "PULSO-TASK-240"
title: "Comparativo, receitas x despesas e gastos por recurso"
status: "Done"
type: "Task"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-100"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Regra de Negócio"
---

# [TASK] Comparativo, receitas x despesas e gastos por recurso

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-100. Primeiros blocos do `GET /api/reports/resumo`.

## 🛠️ Implementação

### `api/src/services/reportService.js` (NOVO — CRIAR)
Seguir padrão de: `api/src/services/dashboardService.js` (`obterSerieReceitasDespesas`, `buildVariacaoPercentual`, `round2`)
- `obterComparativo(usuarioId, periodo)` → receitas, despesas e saldo do período e do anterior, com `variacaoPercentual` (receitas/despesas) e `variacaoValor` (saldo)
- `obterSerieMensal(usuarioId, meses)` → por mês: receitas, despesas, saldo
- `obterGastosPorRecurso(usuarioId, periodo)` → despesas por `TipoRecurso` (`DINHEIRO`, `VA`, `VR`, `VT`, `POUPANCA`), sempre os 5 (zerados quando não houver), com percentual sobre o total

### `api/src/repositories/transactionRepository.js` (EXISTENTE — MODIFICAR)
- Agregações com `groupBy`/`aggregate` do Prisma por mês, tipo e recurso, sem carregar transação a transação

## 📐 Regras de Negócio

- Receita = `RECEITA`, despesa = `DESPESA`; `TRANSFERENCIA` fica fora
- Variação percentual com anterior 0 → `null` (a tela mostra "novo")
- Percentuais de recurso somam 100 (arredondamento no maior)

## ✅ Critérios de Aceite

- Números batem com o Dashboard para o mesmo mês
- Testes unitários com mocks do repositório

## 📋 Resumo

### ✅ Concluído
- Comparativo, série mensal e gastos por recurso em `reportService.js`
- Agregação feita no serviço a partir de uma única busca da janela (o Prisma não agrupa por mês sem SQL cru); `transactionRepository.js` não precisou mudar
- Conferido no banco local: receitas e despesas de nov/2026 e dez/2026 iguais às do Dashboard

### ⏳ Pendente
- Nada
