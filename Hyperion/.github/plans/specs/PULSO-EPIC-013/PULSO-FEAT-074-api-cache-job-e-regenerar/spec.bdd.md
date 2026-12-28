# Spec BDD — API, cache, job e regenerar

> Testes em `Codigo/Pulso/api/tests/integration/insightRoutes.test.js`, `Codigo/Pulso/api/tests/unit/services/insights/{insightPanelService,insightScoreService}.test.js`, `Codigo/Pulso/api/tests/unit/jobs/insightsJobs.test.js` e `Codigo/Pulso/api/tests/unit/messaging/{aiInsightsConsumer,events}.test.js`.

## Feature: API e jobs de Insights

### Scenario 1: Rotas autenticadas
Given uma requisição sem token
When chama `GET /api/insights`, `GET /api/insights/score`, `POST /api/insights/regenerar` ou as rotas de sugestões
Then responde `401`
- **Evidência:** `insightRoutes.test.js` › "%s %s sem token responde 401"

### Scenario 2: Validação do mês
Given um usuário autenticado
When pede `GET /api/insights?mes=2026-11`
Then o painel é buscado para o usuário do token e o mês informado
And `mes` fora do formato `YYYY-MM` responde `400`; mês futuro ("Não há insights para meses futuros") ou anterior a 12 meses ("Só é possível consultar os últimos 12 meses") também respondem `400`
- **Evidência:** `insightRoutes.test.js` › "GET / usa o usuário do token e o mês informado", "GET / com mes=%s responde 400"; `insightPanelService.test.js` › "usa o mês atual por padrão e aceita até 12 meses para trás", "recusa formato inválido, mês futuro e mês antigo demais", "valida o mês antes de qualquer consulta"

### Scenario 3: Primeiro acesso gera, os seguintes usam o guardado
Given um mês ainda sem painel
When o usuário abre o painel
Then ele é gerado, guardado e devolvido sem provedor nem modelo
And no acesso seguinte o painel guardado é usado, com o status das sugestões mesclado; painel guardado sem dados é refeito
And painel gerado enquanto o mês era corrente é refeito depois da virada
- **Evidência:** `insightPanelService.test.js` › "primeiro acesso gera e guarda; não expõe provedor nem modelo", "segundo acesso usa o painel guardado e mescla o status das sugestões", "painel guardado sem dados é refeito no acesso seguinte", "painel gerado durante o mês é refeito depois da virada", "painel sem dados volta sem consultar ações"

### Scenario 4: Regenerar sem limite mensal
Given um painel já gerado
When o usuário chama `POST /api/insights/regenerar` (corpo vazio ou com `mes`)
Then o painel é sempre gerado de novo e cliques simultâneos no mesmo mês compartilham uma única geração
- **Evidência:** `insightRoutes.test.js` › "POST /regenerar aceita corpo vazio e mês"; `insightPanelService.test.js` › "sempre gera de novo, sem limite mensal", "cliques simultâneos no mesmo mês compartilham uma única geração"

### Scenario 5: Freio de 5 regenerações por minuto
Given um usuário
When ele regenera 6 vezes no mesmo minuto
Then as 5 primeiras respondem `200` e a sexta `429`
And `GET /api/insights` e as rotas de sugestões têm freio de 30 por minuto por usuário
- **Evidência:** `insightRoutes.test.js` › "POST /regenerar tem freio de 5 por minuto e depois responde 429", "GET / e sugestões têm freio de 30 por minuto"

### Scenario 6: Histórico do score
Given registros em `historico_score`
When o usuário chama `GET /api/insights/score?dias=15`
Then recebe `{ pontos }` com um ponto por dia (o último valor do dia); `dias` aceita 1 a 90 (padrão 30) e `dias=400` responde `400`
- **Evidência:** `insightRoutes.test.js` › "GET /score devolve os pontos e valida os dias"; `insightScoreService.test.js` › "devolve um ponto por dia, com o último valor do dia", "limita a janela entre 1 e 90 dias e usa 30 por padrão"

### Scenario 7: Job mensal no dia 1
Given usuários com movimento no mês que fechou
When o job roda no dia 1
Then publica um evento `MENSAL` por usuário em `event.ai-insights` (na virada de ano, dezembro do ano anterior)
And fora do dia 1 não faz nada, a menos que seja forçado; a falha de um usuário não interrompe os outros
- **Evidência:** `insightsJobs.test.js` › "no dia 1 dispara um evento por usuário com movimento no mês que fechou", "virada de ano usa dezembro do ano anterior", "fora do dia 1 não faz nada, a menos que seja forçado", "falha em um usuário não interrompe os outros"

### Scenario 8: Consumidor gera e avisa uma vez
Given um evento `MENSAL` na fila
When o consumidor processa
Then gera o painel e cria a notificação `INSIGHT_IA` "Seus insights de <mês> estão prontos" com link `/insights?mes=YYYY-MM`
And não repete quando já avisou, não notifica mês sem dados e ignora eventos sem usuário ou de tipo desconhecido
And dois disparos simultâneos do mesmo período criam uma única notificação
- **Evidência:** `aiInsightsConsumer.test.js` › "formata o nome do mês", "MENSAL gera o painel e avisa o usuário com link para o mês", "MENSAL não repete quando já foi avisado…", "ignora eventos sem usuário ou de tipo desconhecido"; `insightWeeklyService.test.js` › "dois disparos simultâneos geram uma única notificação"; `events.test.js` › "evento de insights sem tipo conhecido é ignorado"

### Scenario 9: Score diário
Given usuários com transação nos últimos 90 dias
When o job diário roda
Then grava o score de cada um, conta as falhas sem parar o lote e percorre vários lotes com cursor
- **Evidência:** `insightsJobs.test.js` › "registra o score de cada usuário ativo", "conta falhas sem parar o lote", "percorre vários lotes com cursor"
