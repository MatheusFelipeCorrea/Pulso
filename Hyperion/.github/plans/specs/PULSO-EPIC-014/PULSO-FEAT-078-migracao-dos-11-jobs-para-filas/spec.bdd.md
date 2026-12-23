# Spec BDD — Migração dos 11 jobs para filas

## Feature: Agendador publica jobs e consumidores os executam

### Scenario 1: Agendador publica o job com broker disponível
Given o broker com status `up`
When `dispatchJob(fila)` é chamado pelo agendador ou por `/api/cron/*`
Then a mensagem `{ triggeredAt }` é publicada na fila `${prefix}.${fila}` e o job não é executado no processo do agendador
And o retorno é `{ queued: true, messageId }`
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/dispatcher.test.js` › "dispatchJob" › "com broker apenas publica e informa o messageId"; `Codigo/Pulso/api/tests/integration/jobs-queue.test.js` › "com broker publica, e o consumidor executa o job uma única vez por mensagem"

### Scenario 2: Sem broker o job roda localmente como antes
Given o broker indisponível ou desativado (sem `AMQP_URL`)
When `dispatchJob(fila)` é chamado
Then a função original do job é executada na hora e o seu resultado é devolvido sem alteração
- **Evidência:** `Codigo/Pulso/api/tests/integration/jobs-queue.test.js` › "sem broker o job roda localmente como antes"; `Codigo/Pulso/api/tests/unit/jobs/dispatcher.test.js` › "sem broker executa o job localmente e devolve o resultado"

### Scenario 3: Cada job tem fila e consumidor próprios
Given o boot da API com `AMQP_URL` configurada e `NODE_ENV` diferente de `test`
When `registerJobConsumers()` é executado
Then há um consumidor por fila do catálogo (11), e cada um chama a função `run*` original do job
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/dispatcher.test.js` › "registra um consumidor por job que executa a função original"

### Scenario 4: Mensagem reentregue não duplica a execução
Given um job publicado e consumido com sucesso
When a mesma mensagem (mesmo `messageId`) é entregue novamente
Then o consumidor confirma a mensagem sem executar o job de novo
- **Evidência:** `Codigo/Pulso/api/tests/integration/jobs-queue.test.js` › "com broker publica, e o consumidor executa o job uma única vez por mensagem"

### Scenario 5: Agendamentos e fuso horário
Given o catálogo de jobs
When `startJobSchedulers()` roda fora da Vercel
Then só jobs com `schedule` são agendados, com `timezone: America/Sao_Paulo` quando definido
And `unverified-cleanup` não é agendado localmente (roda só via `/api/cron/daily`)
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/dispatcher.test.js` › "startJobSchedulers" › "agenda apenas jobs com cron, respeitando o fuso"

### Scenario 6: Falha de um job não derruba o agendador
Given um job agendado cuja execução ou publicação lança erro
When o disparo do `node-cron` acontece
Then o erro é registrado como "Falha no job \"<fila>\": <mensagem>" e o agendador continua ativo
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/dispatcher.test.js` › "startJobSchedulers" › "registra a falha no log sem derrubar o agendador"

### Scenario 7: Fila desconhecida
Given um nome de fila fora do catálogo
When `dispatchJob` é chamado
Then rejeita com "Job desconhecido: <fila>"
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/dispatcher.test.js` › "dispatchJob" › "rejeita fila desconhecida"

### Scenario 8: Rotas /api/cron/* continuam protegidas e funcionando
Given uma chamada a `GET /api/cron/tick` ou `GET /api/cron/daily`
When não há `CRON_SECRET` configurado, ou o header não é `Bearer <CRON_SECRET>`
Then a API responde `503` "CRON_SECRET não configurado" ou `401` "Não autorizado", respectivamente
And com o segredo correto, `tick` despacha `budget-alert` e `token-cleanup`, e `daily` despacha os 11 jobs, respondendo `200 { status: 'ok', ... }`
- **Evidência:** `Codigo/Pulso/api/tests/unit/middlewares/cronAuthMiddleware.test.js` › "retorna 503 quando segredo não está configurado", "retorna 401 quando bearer token está incorreto", "chama next quando token confere" (⚠️ Lacuna: `cronController` sem teste)
