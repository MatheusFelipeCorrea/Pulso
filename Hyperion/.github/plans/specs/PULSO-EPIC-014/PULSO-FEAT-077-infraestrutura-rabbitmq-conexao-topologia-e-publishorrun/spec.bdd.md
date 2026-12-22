# Spec BDD — Infraestrutura RabbitMQ (conexão, topologia e publishOrRun)

## Feature: Camada de mensageria com conexão singleton e fallback local

### Scenario 1: Conexão com broker disponível
Given `AMQP_URL` configurada e o broker acessível
When `messaging.start()` (`connect`) é chamado no boot
Then é aberta uma única conexão com um canal de publicação (confirm) e um de consumo com `prefetch(5)`
And a topologia é declarada, o status passa a `up` e os handlers registrados em `onReady` são executados
- **Evidência:** `Codigo/Pulso/api/tests/unit/messaging/amqpConnection.test.js` › "messaging/amqpConnection" › "conecta, cria os dois canais e dispara os handlers de onReady"

### Scenario 2: Topologia idempotente com prefixo de ambiente
Given o prefixo `AMQP_QUEUE_PREFIX`
When `assertTopology` é executado
Then declara a exchange topic durável `pulso.jobs`, a DLQ `${prefix}.dlq` e 15 filas duráveis (11 jobs + 4 eventos) com `x-dead-letter-routing-key` apontando para a DLQ
And cada fila é ligada à exchange pela routing key igual ao seu nome
- **Evidência:** `Codigo/Pulso/api/tests/unit/messaging/topology.test.js` › "cataloga 11 filas de jobs e 4 de eventos", "aplica o prefixo do ambiente no nome da fila", "declara exchange, DLQ e todas as filas com dead-letter apontando para a DLQ"

### Scenario 3: publishOrRun com broker pronto
Given o broker com status `up`
When `publishOrRun(fila, payload, handlerLocal)` é chamado
Then a mensagem é publicada em `pulso.jobs` como persistente, `application/json`, com `messageId` UUID
And o retorno é `{ mode: 'queued', queue, messageId }` sem executar o handler local
- **Evidência:** `Codigo/Pulso/api/tests/unit/messaging/publisher.test.js` › "publica na fila dedicada com mensagem persistente quando o broker está pronto"

### Scenario 4: Fallback local sem broker ou com falha de publicação
Given o broker indisponível, ou a publicação rejeitada / sem confirmação em 5 s
When `publishOrRun` é chamado
Then o handler local é executado e o retorno é `{ mode: 'local', result }`
And, em falha de publicação, é registrado o aviso "Publicação em \"<fila>\" falhou (...) — executando localmente"
- **Evidência:** `Codigo/Pulso/api/tests/unit/messaging/publisher.test.js` › "executa localmente quando o broker está indisponível", "cai no fallback local quando o broker rejeita a publicação"

### Scenario 5: Sem AMQP_URL o módulo fica desativado
Given `AMQP_URL` ausente
When `connect()` é chamado
Then retorna `false`, o status é `disabled` e nenhuma conexão é tentada
- **Evidência:** `Codigo/Pulso/api/tests/unit/messaging/amqpConnection.test.js` › "fica desativado sem AMQP_URL e não tenta conectar"

### Scenario 6: Reconexão com backoff exponencial
Given `AMQP_URL` configurada
When a conexão inicial falha, ou uma conexão estabelecida emite `close`/`error`
Then o status passa a `down`, os canais são descartados e uma nova tentativa é agendada em `min(1000 × 2^tentativas, 60000)` ms
And o log informa "RabbitMQ indisponível — nova tentativa em Ns"
- **Evidência:** `Codigo/Pulso/api/tests/unit/messaging/amqpConnection.test.js` › "marca como indisponível e agenda reconexão quando a conexão falha", "reconecta quando a conexão cai depois de estabelecida"

### Scenario 7: Retry limitado, DLQ e idempotência no consumo
Given uma mensagem consumida por `createMessageHandler`
When o handler conclui, então a mesma mensagem (mesmo `messageId`) chega de novo
Then a primeira é confirmada (`ack`) e a repetida é confirmada sem reexecutar o handler
And quando o handler falha, a mensagem é republicada com `x-retries + 1` até 3 vezes; acima disso, ou com JSON inválido, recebe `nack` sem requeue e vai para a DLQ
- **Evidência:** `Codigo/Pulso/api/tests/unit/messaging/consumer.test.js` › "confirma a mensagem após o handler concluir", "não reprocessa mensagem já concluída (idempotência)", "republica com contador de tentativas quando o handler falha", "envia para a DLQ ao exceder o limite de tentativas", "envia payload inválido direto para a DLQ"; `Codigo/Pulso/api/tests/unit/messaging/idempotency.test.js` › "reconhece chaves marcadas até expirar o TTL", "ignora mensagens sem messageId", "descarta as entradas mais antigas ao atingir o limite"

### Scenario 8: Encerramento gracioso
Given a API rodando com broker conectado
When o processo recebe SIGTERM ou SIGINT
Then o servidor de socket é fechado, `messaging.stop()` cancela a reconexão pendente e fecha a conexão AMQP, e o Prisma é desconectado (limite de 10 s)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado de `close()` nem do `shutdown` do `server.js`

### Scenario 9: Idempotência persistente, retry com atraso e TTL por fila (PULSO-TASK-225)
Given uma mensagem já processada com sucesso e a API reiniciada (ou outra instância consumindo)
When a mesma mensagem (mesmo `messageId`) é entregue de novo
Then o consumidor a confirma sem executar o handler, pois o `messageId` está em `mensagens_processadas`
And quando o handler falha, a mensagem é republicada com `x-retries` + 1 somente após 2 s, 10 s e 30 s (último atraso se repetir), ficando sem ack durante a espera
And se a republicação falhar, a mensagem volta à fila (`nack` com requeue)
And toda publicação leva `expiration` conforme a fila (1 h para jobs, 24 h para eventos) e mensagens expiradas vão para a DLQ
And se o banco estiver indisponível a deduplicação continua só em memória, sem derrubar o consumo
- **Evidência:** `Codigo/Pulso/api/tests/unit/messaging/idempotency.persistent.test.js` › "lembra a mensagem processada depois de um reinício", "degrada para memória quando o banco falha"; `Codigo/Pulso/api/tests/unit/messaging/consumer.test.js` › "só republica depois do atraso da tentativa e mantém a mensagem sem ack até lá", "devolve a mensagem à fila (nack requeue) se a republicação falhar"; `Codigo/Pulso/api/tests/unit/messaging/publisher.test.js` › TTL da fila de jobs
