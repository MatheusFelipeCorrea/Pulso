# Spec BDD — Resumo semanal

> Testes em `Codigo/Pulso/api/tests/unit/services/insights/insightWeeklyService.test.js`, `Codigo/Pulso/api/tests/unit/jobs/insightsJobs.test.js` e `Codigo/Pulso/api/tests/unit/messaging/aiInsightsConsumer.test.js`.

## Feature: resumo da semana por notificação

### Scenario 1: Job só na segunda-feira
Given usuários com movimento nos últimos 7 dias
When o job roda na segunda-feira
Then publica um evento `SEMANAL` por usuário; em outros dias não faz nada, a menos que seja forçado
- **Evidência:** `insightsJobs.test.js` › "na segunda-feira dispara o resumo para quem teve movimento", "em outros dias não faz nada, a menos que seja forçado"

### Scenario 2: Consumidor delega ao serviço semanal
Given um evento `SEMANAL` na fila `event.ai-insights`
When o consumidor processa
Then chama o envio do resumo semanal do usuário
- **Evidência:** `aiInsightsConsumer.test.js` › "SEMANAL delega ao serviço semanal"

### Scenario 3: Conteúdo do resumo
Given despesas na última semana e na anterior
When o resumo é montado
Then traz o gasto da semana, a variação contra a anterior e a categoria que mais pesou, consultando só o usuário informado
And os textos de variação cobrem igual, a menos e sem semana anterior
- **Evidência:** `insightWeeklyService.test.js` › "calcula datas da semana", "resume gasto, variação e a categoria que mais pesou", "consulta só o usuário informado", "textos de variação: igual, a menos e sem semana anterior"

### Scenario 4: Alerta de orçamento
Given uma categoria com orçamento acima de 80%
When o resumo é montado
Then acrescenta "Atenção: o orçamento de <categoria> está em N%."; se o orçamento falhar, o resumo sai sem o alerta
- **Evidência:** `insightWeeklyService.test.js` › "acrescenta alerta de orçamento acima de 80%", "falha no orçamento não impede o resumo"

### Scenario 5: Notificação com chave da semana
Given um resumo montado
When ele é enviado
Then cria a notificação `INSIGHT_IA` "Resumo da sua semana" com link `/insights` e `metadados.chave` da semana
- **Evidência:** `insightWeeklyService.test.js` › "cria a notificação INSIGHT_IA com chave da semana"

### Scenario 6: Um envio por semana e só com movimento
Given que o resumo da semana já foi enviado, ou que o usuário não teve movimento
When o envio é tentado
Then nada é criado
- **Evidência:** `insightWeeklyService.test.js` › "não repete na mesma semana", "não notifica quem não teve movimento", "sem movimento na semana não há resumo"
