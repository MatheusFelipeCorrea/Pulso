# Spec BDD — Página Insights

> Testes em `Codigo/Pulso/web/tests/unit/pages/insightsPage.test.jsx` e `Codigo/Pulso/web/tests/unit/utils/insightUtils.test.js`.

## Feature: tela /insights

### Scenario 1: Painel do mês atual
Given um usuário com movimento no mês
When ele abre `/insights`
Then o painel do mês atual é buscado e a tela mostra o título "Insights", o recorte da renda, o score, o resumo, os destinos da renda, os últimos meses, os alertas, as anomalias, as assinaturas, o impacto nas metas e o selo "Gerado com IA"
- **Evidência:** `insightsPage.test.jsx` › "busca o painel do mês atual e mostra score, resumo e selo de IA", "mostra os cards do painel: renda, destinos, últimos meses e impacto nas metas"

### Scenario 2: Mês da URL e selo por regras
Given a URL `/insights?mes=2026-11` e um painel com `geradoPor: "regras"`
When a tela carrega
Then o painel de novembro é buscado e o selo mostra "Gerado por regras"
And um mês fechado não mostra a previsão guardada enquanto o mês ainda era corrente
- **Evidência:** `insightsPage.test.jsx` › 'usa o mês da URL e mostra o selo "por regras" quando a IA não foi usada', "não mostra a previsão guardada em um mês fechado"

### Scenario 3: Regenerar
Given o painel carregado
When o usuário clica em "Regenerar"
Then a API regenera o mês exibido, a tela troca pelo novo painel e aparece o toast "Insights atualizados."
And se a API responder `429`, o toast diz para aguardar um minuto
- **Evidência:** `insightsPage.test.jsx` › "regenera o painel e avisa com toast", "mostra o erro do freio de requisições ao regenerar"; `insightUtils.test.js` › "traduz o erro da API e o freio de requisições"

### Scenario 4: Mês sem movimento
Given um painel com `semDados: true`
When a tela carrega
Then mostra "Sem movimentações em dezembro de 2026" e nenhum bloco de análise
- **Evidência:** `insightsPage.test.jsx` › "sem movimentações mostra o estado vazio, sem os blocos de análise"

### Scenario 5: Erro com nova tentativa
Given que a API falha ao buscar o painel
When a tela carrega
Then mostra a mensagem da API e "Tentar novamente" recarrega o painel
- **Evidência:** `insightsPage.test.jsx` › "mostra erro com opção de tentar de novo"

### Scenario 6: Atalho para o assistente
Given o painel carregado
When o usuário vê o bloco de conteúdos
Then "Pedir ao assistente" aponta para `/chatbot?pergunta=…`
- **Evidência:** `insightsPage.test.jsx` › "o atalho do assistente leva ao chatbot com a pergunta pronta"

### Scenario 7: Utilitários de exibição
Given meses, scores e variações
When os formatadores são usados
Then somam meses atravessando o ano, formatam "dezembro de 2026" e "05/12", classificam o score nas faixas do Dashboard (≥81 Excelente, ≥61 Bom, ≥41 Regular, ≤40 Atenção) e descrevem a variação contra o mês anterior
And o mês corrente é calculado em `America/Sao_Paulo`
- **Evidência:** `insightUtils.test.js` › "soma meses atravessando o ano", "formata o rótulo do mês", "formata dia/mês", "classifica o score nas mesmas faixas do Dashboard", "descreve a variação em relação ao mês anterior"; `insightsPage.test.jsx` › "colore o score com as mesmas faixas do Dashboard", "anuncia o estado do checklist e os valores dos últimos meses"
