# Spec BDD — Relatórios Financeiros (PULSO-EPIC-018)

> Spec de nível de épico: amarra os RFs do Módulo 09 aos cenários das features. O detalhe de cada tela/arquivo está em [`PULSO-FEAT-101-tela-de-relatorios/spec.bdd.md`](PULSO-FEAT-101-tela-de-relatorios/spec.bdd.md) e [`PULSO-FEAT-102-exportacao-de-relatorios/spec.bdd.md`](PULSO-FEAT-102-exportacao-de-relatorios/spec.bdd.md). Testes da API em `Codigo/Pulso/api/tests/unit/services/report*.test.js` e `Codigo/Pulso/api/tests/integration/reportRoutes.test.js`.

## Rastreabilidade

| RF | Requisito | Cenários |
|----|-----------|----------|
| RF-067 | Relatório do período com receitas, despesas e saldo vs período anterior | 1, 2, 3 |
| RF-068 | Análise por categoria em barras (sem pizza) | 7 |
| RF-069 | Receitas x despesas por mês | 4 |
| RF-070 | Evolução do saldo (mês × acumulado) | 5 |
| RF-071 | Exportar PDF | 9 |
| RF-072 | Exportar CSV das transações | 10 |
| RF-205 | Gastos por recurso | 6 |
| RF-206 | Maiores gastos + atalho para Transações | 8 |
| RF-207 | Métricas rápidas | 6 |
| RF-208 | Excel com aba de resumo e abas de tabelas | 11 |

## Feature: Relatórios financeiros do usuário

### Scenario 1: Período padrão e intervalos (RF-067)
Given um usuário autenticado em 23/12/2026 (America/Sao_Paulo)
When abre `/reports` sem parâmetros ou escolhe 3M, 6M, 12M ou Ano
Then o período é o mês atual no fuso de São Paulo, ou a janela que termina no mês escolhido
And o período anterior tem o mesmo tamanho e vem logo antes
- **Evidência:** `reportPeriodService.test.js` › "sem query usa o mês atual em São Paulo (não o UTC do servidor)", "periodo=3m termina no mês informado…", "periodo=12m atravessa o ano", "periodo=ano usa janeiro a dezembro…"; FEAT-101 cenários 1, 4–8

### Scenario 2: Comparativo do período (RF-067)
Given receitas, despesas e transferências no período e no anterior
When o resumo é calculado
Then receitas, despesas e saldo vêm com a variação contra o período anterior
And transferências não contam como receita nem despesa
- **Evidência:** `reportService.test.js` › "compara receitas, despesas e saldo com o mês anterior (sem o ajuste de importação)"; FEAT-101 cenários 2 e 3

### Scenario 3: Só dados do próprio usuário (RF-067)
Given dois usuários com transações e categorias
When o usuário A pede o resumo ou a análise de uma categoria do usuário B
Then o resumo usa só o usuário do token
And a categoria de outro usuário responde 404
- **Evidência:** `reportRoutes.test.js` › "resumo usa o usuário do token e repassa o período validado", "análise por categoria repassa o id e propaga o 404 do serviço"; `reportService.test.js` › "busca só dados do usuário…", "categoria de outro usuário responde 404"

### Scenario 4: Receitas x despesas por mês (RF-069)
Given o filtro em um mês
When a tela carrega
Then o gráfico mostra os últimos 6 meses com o período selecionado em destaque
- **Evidência:** `reportPeriodService.test.js` › "periodo=mes: anterior é o mês anterior e o gráfico mostra 6 meses"; `reportService.test.js` › "série mensal cobre 6 meses…"

### Scenario 5: Evolução do saldo (RF-070)
Given a série mensal do período
When o usuário alterna entre "Saldo do mês" e "Saldo acumulado"
Then o acumulado inclui o saldo inicial e o ajuste de importação
- **Evidência:** `reportService.test.js` › "série mensal cobre 6 meses e o saldo acumulado inclui o saldo inicial e o ajuste"; FEAT-101 cenário 14

### Scenario 6: Gastos por recurso e métricas rápidas (RF-205, RF-207)
Given despesas em Dinheiro, VA, VR, VT e Poupança
When o resumo é calculado
Then os 5 recursos aparecem com percentuais somando 100 (sem gasto = "Sem gastos")
And as métricas trazem média diária (dias até hoje no mês em andamento), dia mais caro e categoria que mais cresceu
- **Evidência:** `reportService.test.js` › "gastos por recurso trazem os 5 recursos…", "métricas: média diária, dia mais caro e categoria que mais cresceu", "mês em andamento divide a média pelos dias até hoje"; FEAT-101 cenários 12 e 13

### Scenario 7: Análise por categoria (RF-068)
Given categorias com gasto no período
When o usuário escolhe uma categoria
Then vê a série mensal em barras, total, média por mês e variação contra o período anterior
And não existe gráfico de pizza (decisão do PO)
- **Evidência:** `reportService.test.js` › "monta a série mensal da categoria e a variação contra o período anterior"; FEAT-101 cenário 15

### Scenario 8: Maiores gastos (RF-206)
Given despesas no período
When a tela carrega
Then lista as 5 maiores em ordem de valor
And "Ver todos" abre `/transactions` filtrada por despesas do período
- **Evidência:** `reportService.test.js` › "maiores gastos vêm ordenados por valor, com categoria"; FEAT-101 cenário 11

### Scenario 9: Exportar PDF (RF-071)
Given o resumo carregado
When o usuário exporta o PDF
Then baixa `pulso-relatorio-<período>.pdf` (A4) com resumo, gráficos e tabelas
- **Evidência:** FEAT-102 cenários 3, 10 e 11

### Scenario 10: Exportar CSV (RF-072)
Given transações no período
When o usuário exporta o CSV
Then baixa `pulso-transacoes-<período>.csv` em UTF-8 com BOM e `;`, protegido contra fórmulas
And período vazio avisa e não baixa; período grande demais responde 422 com mensagem
- **Evidência:** `reportService.test.js` › "acima do limite responde 422 sem buscar as transações"; `reportRoutes.test.js` › "exportação propaga o 422 de período grande demais"; FEAT-102 cenários 4–7 e 12

### Scenario 11: Exportar Excel (RF-208)
Given o resumo e as transações do período
When o usuário exporta o Excel
Then baixa `pulso-relatorio-<período>.xlsx` com a aba Resumo (logo, cartões, tabelas delimitadas e gráficos nativos do Excel) e uma aba por tabela
- **Evidência:** FEAT-102 cenários 8 e 9

### Scenario 12: Período sem movimentação
Given um período sem receitas nem despesas
When o resumo é calculado e exibido
Then a API devolve zeros e nulos amigáveis e a tela e os arquivos mostram "Sem movimentações neste período"
- **Evidência:** `reportService.test.js` › "período sem movimentação devolve zeros e nulos amigáveis"; FEAT-101 cenário 9; FEAT-102 cenários 7 e 9
