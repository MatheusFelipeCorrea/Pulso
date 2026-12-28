# Spec BDD — QA de Insights

> Testes em `Codigo/Pulso/api/tests/unit/services/ai/aiProviderRouter.test.js`, `Codigo/Pulso/api/tests/unit/services/insights/*.test.js`, `Codigo/Pulso/api/tests/unit/jobs/insightsJobs.test.js`, `Codigo/Pulso/api/tests/unit/messaging/aiInsightsConsumer.test.js`, `Codigo/Pulso/api/tests/integration/insightRoutes.test.js`, `Codigo/Pulso/web/tests/unit/pages/insightsPage.test.jsx` e `Codigo/Pulso/web/tests/unit/utils/insightUtils.test.js`.

## Feature: regressão de Insights sem IA real

### Scenario 1: Roteador sem rede real
Given o `fetch` mockado
When a suíte do roteador roda
Then cobre ausência de chave, rodízio, descanso por `429`/`403`, fallback ao OpenRouter, timeout, imagem e que nenhuma chave vaza
- **Evidência:** `aiProviderRouter.test.js` (incl. "tudo falhando devolve 503 sem vazar nenhuma chave")

### Scenario 2: Cálculos determinísticos
Given fixtures de transações, orçamento e metas
When as suítes de contexto, análise e extras rodam
Then cobrem série de 6 meses, categorias, score igual ao Dashboard, projeções, alertas, assinaturas, anomalias, previsão, impacto nas metas e sugestões acionáveis
- **Evidência:** `insightContextService.test.js`, `insightAnalysis.test.js`, `insightExtras.test.js`

### Scenario 3: Geração com IA mockada
Given o `aiProviderRouter` mockado
When a suíte de geração roda
Then cobre textos aceitos, valores inventados descartados, chaves inventadas ignoradas, links removidos e queda para regras
- **Evidência:** `insightGenerationService.test.js`

### Scenario 4: Painel, ações, score e semanal
Given Prisma e serviços de domínio mockados
When as suítes de serviço rodam
Then cobrem validação de mês, cache do painel, regenerar sem limite, aplicar/dispensar sugestão, score diário e resumo semanal
- **Evidência:** `insightPanelService.test.js`, `insightActionService.test.js`, `insightScoreService.test.js`, `insightWeeklyService.test.js`

### Scenario 5: Rotas HTTP
Given a aplicação Express com os serviços mockados
When a suíte de integração roda
Then cobre `401` sem token, `400` para mês, dias e chave inválidos, `429` na sexta regeneração do minuto e o uso do usuário do token
- **Evidência:** `insightRoutes.test.js`

### Scenario 6: Jobs e fila
Given datas fixas
When as suítes de jobs e consumidor rodam
Then cobrem o dia 1, a segunda-feira, o score diário em lotes, falhas isoladas e a idempotência das notificações
- **Evidência:** `insightsJobs.test.js`, `aiInsightsConsumer.test.js`

### Scenario 7: Tela
Given o client de insights mockado
When as suítes web rodam
Then cobrem carregamento, mês da URL, navegação, regenerar, aplicar com confirmação, dispensar, vazio, erro e atalho do assistente
- **Evidência:** `insightsPage.test.jsx`, `insightUtils.test.js`
