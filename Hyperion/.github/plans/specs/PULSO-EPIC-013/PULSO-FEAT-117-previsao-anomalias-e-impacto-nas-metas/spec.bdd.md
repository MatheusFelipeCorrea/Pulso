# Spec BDD — Previsão, anomalias e impacto nas metas

> Testes em `Codigo/Pulso/api/tests/unit/services/insights/insightExtras.test.js`, `Codigo/Pulso/web/tests/unit/pages/insightsPage.test.jsx` e `Codigo/Pulso/web/tests/unit/utils/insightUtils.test.js`.

## Feature: camada de análise do painel

### Scenario 1: Assinaturas e recorrências
Given despesas com a mesma descrição (sem acento, números e pontuação) em 3 ou mais meses seguidos e valor estável
When as assinaturas são detectadas
Then cada uma traz valor médio, dia de cobrança, última cobrança, próxima prevista e custo anual
And compras frequentes (3+ lançamentos no mesmo mês) e valores instáveis ficam de fora
And duas cobranças no mês somam o `valorNoMes`
- **Evidência:** `insightExtras.test.js` › "normaliza descrições sem acento, números e pontuação", "lista despesas repetidas por 3+ meses seguidos com valor estável", "ignora compras frequentes…", "três cobranças no mês descartam a assinatura e duas somam o valor do mês"

### Scenario 2: Próxima cobrança
Given o mês corrente
When a assinatura ainda não foi cobrada
Then a sequência continua a partir do mês anterior e a próxima cobrança cai ainda neste mês se o dia não passou; mês fechado não tem próxima cobrança
- **Evidência:** `insightExtras.test.js` › "mês corrente ainda sem cobrança continua a sequência…", "prevê a cobrança ainda deste mês quando o dia não passou", "mês fechado não tem próxima cobrança"

### Scenario 3: Anomalias
Given o mês e o histórico
When as anomalias são detectadas
Then aponta categoria acima do padrão, gasto atípico e possível duplicidade, sempre com "possível" e no máximo 5 itens
And mês dentro do padrão não tem anomalia; duplicidade não vale para assinaturas nem valores muito baixos
And categoria fora do top 8 aparece com o nome, não como "Sem categoria"
- **Evidência:** `insightExtras.test.js` › "aponta categoria acima do padrão, gasto atípico e possível duplicidade", 'usa sempre a linguagem de "possível"…', "não reporta nada num mês dentro do padrão", "duplicidade não vale para assinaturas nem valores muito baixos", "anomalia fora do top 8 mostra o nome da categoria"

### Scenario 4: Previsão de fechamento
Given o mês em andamento com dados
When a previsão é calculada
Then projeta as despesas pelo ritmo variável, deixa as assinaturas já cobradas fora da conta e soma as que ainda vão cair no mês
And mês fechado ou sem dados não tem previsão; no começo do mês a confiança é baixa
- **Evidência:** `insightExtras.test.js` › "projeta pelo ritmo variável…", "soma assinaturas que ainda vão cair no mês", "só existe para o mês em andamento e com dados", "confiança baixa no começo do mês"

### Scenario 5: Impacto nas metas
Given metas ativas e economia estimada pelas sugestões
When o impacto é calculado
Then compara os meses no ritmo atual (aportes ou, sem aportes, valor mensal sugerido) com os meses usando a economia, para até 3 metas de prazo mais curto
And sem ritmo nenhum só informa o prazo com a economia; sem economia, sem metas ou com meta concluída devolve `null`
- **Evidência:** `insightExtras.test.js` › "compara o prazo no ritmo atual…", "sem aportes usa o valor mensal sugerido", "sem ritmo nenhum só informa o prazo com a economia", "devolve null sem economia…", "limita a 3 metas, as de prazo mais curto"

### Scenario 6: Seletor de mês
Given a tela de Insights
When o usuário clica em "Mês anterior"
Then a URL vira `/insights?mes=2026-11`, o painel desse mês é buscado e "Próximo mês" fica habilitado
And no mês atual "Próximo mês" fica desabilitado; mês da URL inválido ou fora da janela de 12 meses cai no mês atual
- **Evidência:** `insightsPage.test.jsx` › "navega entre meses pela seta e sincroniza a URL", "não deixa ir além do mês atual"; `insightUtils.test.js` › "limita a janela a 12 meses para trás", "aceita o mês da URL só se válido e dentro da janela"

### Scenario 7: Mês fechado só para leitura
Given um mês passado
When a tela carrega
Then não aparece "Como o mês deve fechar" nem os botões de aplicar, e aparece "sugestões só para consulta"
- **Evidência:** `insightsPage.test.jsx` › 'usa o mês da URL e mostra o selo "por regras" quando a IA não foi usada'

### Scenario 8: Seções na tela
Given um painel com anomalias e assinaturas
When a tela carrega
Then a seção "Fora do padrão e assinaturas" mostra o texto da anomalia ("Possível exagero em Lazer…") e a assinatura ("Academia Smart Fit")
- **Evidência:** `insightsPage.test.jsx` › "busca o painel do mês atual e mostra score, resumo e selo de IA"
