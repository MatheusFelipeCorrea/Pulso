# Spec BDD — Tela de Relatórios (/reports)

## Feature: Relatórios financeiros por período

### Scenario 1: Abrir a tela no mês atual
Given um usuário autenticado e hoje é 23/12/2026
When abre `/reports` sem parâmetros
Then a tela busca `obterResumo({ periodo: 'mes', mes: '2026-12' })`
And exibe "Dezembro/2026 comparado com Novembro/2026"
- **Evidência:** `Codigo/Pulso/web/tests/unit/pages/reportsPage.test.jsx` › "abre no mês atual e busca o resumo desse período"; `Codigo/Pulso/web/tests/unit/utils/reportUtils.test.js` › "filtroFromSearchParams" › "sem parâmetros usa o mês atual"

### Scenario 2: Comparativo de receitas, despesas e saldo
Given o resumo do período com receitas R$ 4.170,80 (+16%), despesas R$ 8.681,45 (−35,6%) e saldo −R$ 4.510,65 (+R$ 5.363,06)
When a tela carrega
Then exibe três cards (Receitas, Despesas e Saldo) com valor, variação e "vs Novembro/2026"
And o saldo mostra a variação em reais e não em percentual
- **Evidência:** `reportsPage.test.jsx` › "mostra o comparativo de receitas, despesas e saldo com a variação"

### Scenario 3: Cor da variação (despesa tem tom invertido)
Given uma variação positiva
When o bloco é receita ou saldo
Then o tom é "positivo" (verde)
But quando o bloco é despesa, a mesma subida tem tom "negativo" (vermelho)
And variação zero ou ausente é "neutro"
- **Evidência:** `reportUtils.test.js` › "tomVariacao" › "receita ou saldo subindo é positivo", "despesa subindo é negativa (tom inverso)", "sem variação ou sem base é neutro"

### Scenario 4: Trocar o tipo de período pelas abas
Given a tela aberta em "Mês"
When o usuário escolhe "3M"
Then a tela busca `{ periodo: '3m', mes: '2026-12' }` e recarrega os blocos
And a URL passa a ser `/reports?periodo=3m&mes=2026-12`
- **Evidência:** `reportsPage.test.jsx` › "trocar o período pelas abas recarrega os blocos e atualiza a URL"; `Codigo/Pulso/web/tests/unit/components/reportPeriodFilter.test.jsx` › "troca o tipo de período pelas abas"

### Scenario 5: Navegar entre meses e anos pelas setas
Given o filtro em Outubro/2026
When o usuário clica em "Mês anterior" e depois em "Próximo mês"
Then o mês muda para 2026-09 e depois para 2026-11
And, no modo "Ano", as setas mudam o ano
- **Evidência:** `reportPeriodFilter.test.jsx` › "navega para o mês anterior e para o próximo", "no modo "Ano" as setas mudam o ano"

### Scenario 6: Não avançar além do período atual
Given o filtro em Dezembro/2026 (mês atual)
When a tela renderiza as setas e a grade de meses
Then "Próximo mês" fica desabilitado
And os meses futuros ficam desabilitados na grade e não dá para avançar para um ano futuro
- **Evidência:** `reportPeriodFilter.test.jsx` › "bloqueia avançar além do mês atual", "desabilita meses futuros na grade"

### Scenario 7: Escolher o período pela grade
Given o filtro em Outubro/2026
When o usuário abre o rótulo do período e escolhe "Março de 2026"
Then o filtro muda para `{ mes: '2026-03' }` e a grade fecha
And a grade também fecha com Esc
And no modo "Ano" a grade lista os anos e escolhe um
And nos intervalos (3M, 6M, 12M) a grade avisa "Escolha o último mês da janela"
- **Evidência:** `reportPeriodFilter.test.jsx` › "abre a grade de meses, escolhe um mês e fecha", "fecha a grade com Esc", "no modo "Ano" a grade lista anos e escolhe um", "nos intervalos explica que o mês escolhido é o último da janela"

### Scenario 7b: Rótulo do período
Given um filtro de mês, intervalo ou ano
When o rótulo é calculado
Then mostra "Dezembro 2026", "Out – Dez 2026", "Set 2025 – Fev 2026" (atravessa anos) ou "2025"
- **Evidência:** `reportUtils.test.js` › "rotuloFiltro" › "mês específico", "intervalo dentro do mesmo ano", "intervalo que atravessa anos mostra os dois anos", "ano inteiro"; "somarMeses atravessa a virada de ano nos dois sentidos"

### Scenario 8: Período vindo da URL
Given a URL `/reports?periodo=ano&ano=2025`
When a tela abre
Then busca `{ periodo: 'ano', ano: '2025' }` e marca a aba "Ano inteiro"
And parâmetros inválidos (`periodo=semana`, `mes=2026-13`, `ano=abc`) caem no mês atual
- **Evidência:** `reportsPage.test.jsx` › "lê o período da URL"; `reportUtils.test.js` › "filtroFromSearchParams" › "lê período, mês e ano válidos da URL", "ignora valores inválidos e volta ao padrão"; "filtroParaParams"

### Scenario 9: Período sem movimentação
Given um período sem receitas nem despesas
When a tela carrega
Then os blocos mostram "Sem movimentações neste período." (ou "Nenhuma despesa neste período.")
And "Análise por categoria" mostra "Nenhuma categoria com gastos neste período."
And o link "Ver todos" não aparece
- **Evidência:** `reportsPage.test.jsx` › "período sem movimentação mostra o estado vazio nos blocos"

### Scenario 10: Erro da API
Given a API responde erro "Falha ao gerar o relatório."
When a tela carrega
Then cada bloco mostra a mensagem com o botão "Tentar novamente"
And ao clicar a tela busca de novo e exibe os dados
- **Evidência:** `reportsPage.test.jsx` › "erro da API mostra a mensagem com "Tentar novamente" e recarrega"

### Scenario 11: Maiores gastos e atalho para Transações
Given as duas maiores despesas do período
When a tela carrega
Then lista "Aluguel do quarto" e "Cabo USB-C" em ordem
And "Ver todos" aponta para `/transactions?tipo=DESPESA&inicio=2026-12-01&fim=2026-12-31`
And a tela de Transações abre já filtrada pelo tipo e pelo período (datas inválidas ou invertidas são ignoradas)
- **Evidência:** `reportsPage.test.jsx` › "lista os maiores gastos e o link leva às despesas do período em /transactions"; `reportUtils.test.js` › "linkTransacoesDoPeriodo"; `Codigo/Pulso/web/tests/unit/utils/transactionFilters.test.js` › "filtrosTransacaoFromSearchParams"

### Scenario 12: Métricas rápidas
Given média diária R$ 377,45, dia mais caro 08/12 (R$ 1.514,00) e a categoria Moradia crescendo 50%
When a tela carrega
Then mostra "R$ 377,45/dia", "08/12" com "R$ 1.514,00 gastos no dia" e a categoria que mais cresceu com o percentual
- **Evidência:** `reportsPage.test.jsx` › "mostra as métricas rápidas"; `reportUtils.test.js` › "formatDiaMes converte a data ISO em dd/mm", "formatPercentual aplica sinal só quando pedido"

### Scenario 13: Gastos por recurso
Given despesas em Dinheiro e Vale-Alimentação e nenhuma nos demais recursos (incluindo Poupança)
When a tela carrega
Then lista os recursos ordenados do maior para o menor gasto
And os recursos sem gasto aparecem como "Sem gastos"
- **Evidência:** `reportsPage.test.jsx` › "gastos por recurso mostra os recursos sem gasto como "Sem gastos""

### Scenario 14: Evolução do saldo (mês × acumulado)
Given o bloco "Evolução do saldo" em "Saldo do mês"
When o usuário escolhe "Saldo acumulado"
Then o modo acumulado fica selecionado e o do mês, desmarcado
- **Evidência:** `reportsPage.test.jsx` › "alterna a evolução do saldo entre "Do mês" e "Acumulado""

### Scenario 15: Análise por categoria
Given categorias com gasto no período
When a tela carrega
Then seleciona a primeira categoria e busca `obterAnaliseCategoria('cat-1', { periodo: 'mes', mes: '2026-12' })`
And exibe total, média por mês, variação contra o período anterior e o gráfico com resumo textual ("Gastos com Moradia por mês…")
- **Evidência:** `reportsPage.test.jsx` › "a análise por categoria busca a série da primeira categoria"

### Scenario 16: Acessibilidade
Given a tela carregada
When um leitor de tela percorre a página
Then existe um `h1` "Relatórios" e um `h2` por bloco, na ordem: Resumo do período, Receitas x Despesas, Gastos por recurso, Evolução do saldo, Métricas rápidas, Análise por categoria, Maiores gastos
And as abas e o alternador de saldo são `radiogroup` com rótulos
And os cards de comparação têm `aria-label` com valor e variação
- **Evidência:** `reportsPage.test.jsx` › "cada bloco tem um título (heading) próprio", "mostra o comparativo de receitas, despesas e saldo com a variação"; `reportPeriodFilter.test.jsx` › "mostra o período escolhido e marca a aba ativa"

### Scenario 17: Formatação de valores e eixos
Given valores monetários, percentuais e séries
When o gráfico monta os eixos
Then o eixo abrevia milhares ("R$ 1,5k"), usa "−" para negativos e inclui o ano quando a série atravessa anos
- **Evidência:** `reportUtils.test.js` › "formatEixoMoeda abrevia milhares", "serieAtravessaAnos detecta séries com mais de um ano"

### Scenario 18: Responsivo e temas (verificação visual)
Given a tela aberta em 1440 px, 850 px e 390 px, nos temas escuro e claro
When o usuário rola a página
Then o desktop usa 3 colunas, o tablet 2 e o celular 1, sem rolagem horizontal da página
And o filtro vira grade de 5 abas no celular e os gráficos longos rolam na horizontal dentro do card
- **Evidência:** verificação manual no navegador (prints no PR); não coberta por teste automatizado (jsdom não calcula layout)

### Scenario 19: Link do Dashboard
Given o gráfico "Receitas x Despesas" do Dashboard em um mês
When o usuário clica em "Ver relatório"
Then abre `/reports?periodo=mes&mes=<mês do dashboard>`
- **Evidência:** lacuna — o componente `DashboardIncomeExpenseChart` não tem teste; validado manualmente. Registrar teste na `PULSO-TASK-248` se o Dashboard ganhar cobertura.
