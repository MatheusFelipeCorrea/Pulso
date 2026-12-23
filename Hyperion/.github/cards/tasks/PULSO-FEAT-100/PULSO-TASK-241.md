---
card_id: "PULSO-TASK-241"
title: "Evolução do saldo, maiores gastos e métricas rápidas"
status: "Done"
type: "Task"
priority: "High"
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

# [TASK] Evolução do saldo, maiores gastos e métricas rápidas

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-100. Completa o payload do `GET /api/reports/resumo`.

## 🛠️ Implementação

### `api/src/services/reportService.js` (EXISTENTE após TASK-240 — MODIFICAR)
- `saldoAcumulado` em cada item de `serieMensal`: soma de receitas − despesas de **todas** as transações até o fim daquele mês
- `obterMaioresGastos(usuarioId, periodo, limite = 5)` → despesas ordenadas por valor desc, com categoria (nome, cor, ícone) e recurso
- `obterMetricas(usuarioId, periodo)`:
  - `mediaDiaria` = despesas do período ÷ dias considerados
  - `diaMaisCaro` = dia com maior soma de despesas (data + total)
  - `categoriaQueMaisCresceu` = categoria com maior aumento **em R$** de despesa contra o período anterior, com `variacaoPercentual`
- `categoriasDisponiveis` = categorias de despesa com gasto na janela do gráfico, ordenadas por total

## 📐 Regras de Negócio

- Dias considerados na média: período passado = todos os dias; período que inclui hoje = até hoje
- Empate no dia mais caro: o mais recente
- Nenhuma categoria cresceu → `categoriaQueMaisCresceu: null` (a tela mostra "Nenhuma categoria cresceu")
- Período sem despesas → `maioresGastos: []`, `mediaDiaria: "0.00"`, `diaMaisCaro: null`

## ✅ Critérios de Aceite

- Testes unitários cobrindo as regras acima

## 📋 Resumo

### ✅ Concluído
- Saldo acumulado (inclui o ajuste de saldo da importação, como o Dashboard), maiores gastos, métricas e categorias disponíveis

### ⏳ Pendente
- Nada
