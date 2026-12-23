---
card_id: "PULSO-FEAT-100"
title: "API de relatórios (agregações por período)"
status: "Done"
type: "Feature"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-EPIC-018"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "API"
  - "Regra de Negócio"
---

# [FEATURE] API de relatórios (agregações por período)

> **Contexto:** Sprint-9 · Épico PULSO-EPIC-018. Hoje só existe a agregação do Dashboard (`dashboardService.js`), presa ao mês. Os relatórios precisam de períodos maiores, comparativo com o período anterior e métricas novas.

## 📝 Descrição

Como usuário, eu quero que a API me entregue os números do relatório já calculados para o período escolhido, para que a tela e as exportações mostrem dados consistentes.

## 🔌 Contrato

### Período (comum a todos os endpoints)

| Query | Valores | Padrão |
|-------|---------|--------|
| `periodo` | `mes` · `3m` · `6m` · `12m` · `ano` | `mes` |
| `mes` | `YYYY-MM` (fim da janela para `mes`/`3m`/`6m`/`12m`) | mês atual em America/Sao_Paulo |
| `ano` | `YYYY` (só com `periodo=ano`) | ano atual |

**Período anterior** (para comparativo e "categoria que mais cresceu"): janela de mesmo tamanho imediatamente antes (mês anterior; 3/6/12 meses anteriores; ano anterior).

### `GET /api/reports/resumo`

```json
{
  "periodo": { "tipo": "mes", "inicio": "2026-12-01", "fim": "2026-12-31", "rotulo": "Dezembro/2026", "anterior": { "inicio": "2026-11-01", "fim": "2026-11-30", "rotulo": "Novembro/2026" } },
  "comparativo": {
    "receitas": { "atual": "5480.00", "anterior": "5074.07", "variacaoPercentual": 8.0 },
    "despesas": { "atual": "3965.00", "anterior": "4087.63", "variacaoPercentual": -3.0 },
    "saldo": { "atual": "1515.00", "anterior": "1315.00", "variacaoValor": "200.00" }
  },
  "serieMensal": [{ "mes": "2026-07", "receitas": "5800.00", "despesas": "4100.00", "saldo": "1700.00", "saldoAcumulado": "9800.00" }],
  "gastosPorRecurso": [{ "recurso": "DINHEIRO", "valor": "2430.00", "percentual": 41.0 }],
  "maioresGastos": [{ "id": "…", "descricao": "Aluguel", "valor": "1200.00", "data": "2026-12-05", "recurso": "DINHEIRO", "categoria": { "id": "…", "nome": "Moradia", "cor": "#8B5CF6", "icone": "House" } }],
  "metricas": {
    "mediaDiaria": "132.00",
    "diaMaisCaro": { "data": "2026-12-05", "total": "1456.00" },
    "categoriaQueMaisCresceu": { "categoria": { "id": "…", "nome": "Alimentação", "cor": "#EC4899", "icone": "Utensils" }, "variacaoValor": "180.00", "variacaoPercentual": 12.0 }
  },
  "categoriasDisponiveis": [{ "id": "…", "nome": "Alimentação", "cor": "#EC4899", "icone": "Utensils", "total": "890.00" }]
}
```

### `GET /api/reports/categorias/:categoriaId`

Série mensal de despesas de uma categoria na mesma janela do gráfico, com total, média mensal e variação contra o período anterior. `404` se a categoria não for do usuário.

### `GET /api/reports/transacoes`

Todas as transações do período (sem paginação, limite de 10.000) para as exportações, com categoria, recurso, tags e tipo. Acima do limite: `422` com mensagem orientando reduzir o período.

## ✅ Critérios de Aceite

- Endpoints protegidos por `authMiddleware`; só dados do usuário autenticado
- Sem `periodo`/`mes`, devolve o mês atual no fuso de São Paulo
- Parâmetros inválidos retornam `400` com mensagem clara (padrão `AppError`)
- Transferências não contam como receita/despesa
- Valores monetários como string com 2 casas (padrão do Dashboard)
- Cobertura de testes unitários dos cálculos e de integração das rotas

## 🔗 Sub-issues

- PULSO-TASK-239
- PULSO-TASK-240
- PULSO-TASK-241
- PULSO-TASK-242
- PULSO-TASK-243

## 📋 Resumo

### ✅ Concluído
- Contrato definido
- Implementação e testes (TASK-239 a 243)
- No `saldo` do comparativo também vai `variacaoPercentual`; `categoriaQueMaisCresceu` traz `atual` e `anterior`; a análise por categoria traz `atual`, `anterior` e `variacaoPercentual`

### ⏳ Pendente
- Nada
