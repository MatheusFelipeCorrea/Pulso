# Spec BDD — Observabilidade, documentação e testes de contrato da mensageria

## Feature: Health informativo da mensageria e garantia de fallback

### Scenario 1: Health com broker desativado
Given a API sem `AMQP_URL` e sem servidor de socket ativo
When alguém chama `GET /api/health` sem autenticação
Then a resposta é `200` com `{ status: 'ok', message: '💜 Pulso API rodando!', broker: 'disabled', websocket: { status: 'disabled', conexoes: 0 } }`
- **Evidência:** `Codigo/Pulso/api/tests/integration/health.test.js` › "GET /api/health" › "informa broker desativado e WebSocket sem conexões sem falhar"

### Scenario 2: Health continua 200 com o broker fora do ar
Given `AMQP_URL` configurada e o broker com status `down`
And o servidor de socket ativo com 3 clientes
When alguém chama `GET /api/health`
Then a resposta é `200` com `broker: 'down'` e `websocket: { status: 'up', conexoes: 3 }`
- **Evidência:** `Codigo/Pulso/api/tests/integration/health.test.js` › "continua 200 com o broker fora do ar"

### Scenario 3: Health durante a conexão ao broker
Given o broker em processo de conexão
When alguém chama `GET /api/health`
Then `broker` é `connecting` (valor também documentado em `Hospedagem.md`)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado do valor `connecting`

### Scenario 4: Fallback sem broker garantido por testes
Given o broker indisponível
When jobs são despachados ou eventos emitidos
Then a suíte garante execução local (`publishOrRun` → `mode: 'local'`), resultado do job devolvido e e-mail enviado na hora
- **Evidência:** `Codigo/Pulso/api/tests/unit/messaging/publisher.test.js` › "executa localmente quando o broker está indisponível"; `Codigo/Pulso/api/tests/integration/jobs-queue.test.js` › "sem broker o job roda localmente como antes"; `Codigo/Pulso/api/tests/unit/messaging/events.test.js` › "sem broker envia o e-mail de verificação na hora"

### Scenario 5: Documentação de implantação e operação
Given a documentação do projeto
When a equipe consulta a hospedagem e os diagramas
Then `Hospedagem.md` descreve CloudAMQP (prod/dev), `AMQP_QUEUE_PREFIX`, o fallback `publishOrRun` e o formato do health
And `pulso-implantacao.puml` e `pulso-sequencia.puml` incluem RabbitMQ e WebSocket
- **Evidência:** ⚠️ Lacuna: verificação manual (documentação), sem teste automatizado

### Scenario 6: Coleção Postman de smoke e contrato
Given a coleção *Pulso API — Smoke & Contract* com ambientes DEV e PROD
When executada contra a API
Then verifica o health e o `401` em rotas protegidas
- **Evidência:** ⚠️ Lacuna: coleção não versionada no repositório (apenas citada em `Documentacao/02-Engenharia/Deploy/Hospedagem.md`); não foi possível conferir o conteúdo
