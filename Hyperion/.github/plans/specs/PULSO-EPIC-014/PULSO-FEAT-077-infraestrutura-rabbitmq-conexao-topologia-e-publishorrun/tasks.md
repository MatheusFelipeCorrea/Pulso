# Tasks — Infraestrutura RabbitMQ (conexão, topologia e publishOrRun)

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-153 | Backend — módulo amqpConnection (singleton, canais e reconexão) | Estado singleton (`disabled`/`connecting`/`up`/`down`), conexão com `heartbeat: 30`, confirm channel + canal de consumo `prefetch(5)`, `onReady` para consumidores, reconexão com backoff até 60 s e `close()` integrado ao `shutdown`. | API | `Codigo/Pulso/api/src/messaging/amqpConnection.js`, `Codigo/Pulso/api/src/messaging/index.js`, `Codigo/Pulso/api/src/config/env.js`, `Codigo/Pulso/api/src/server.js` |
| PULSO-TASK-154 | Backend — topologia (exchange, 16 filas e DLQ) e catálogo de filas | Catálogo `JOB_QUEUES` (11) e `EVENT_QUEUES` (4), `queueName(base, prefix)` e `assertTopology` declarando exchange topic `pulso.jobs`, DLQ e bindings. | API | `Codigo/Pulso/api/src/messaging/queues.js`, `Codigo/Pulso/api/src/messaging/topology.js` |
| PULSO-TASK-155 | Backend — publishOrRun, consumidores idempotentes, retry e DLQ | `publish` com confirmação e timeout de 5 s; `publishOrRun` com fallback local; `registerConsumer`/`createMessageHandler` com `x-retries` (máx. 3), DLQ via `nack` e store de idempotência em memória (TTL 24 h, 5000 chaves). | API | `Codigo/Pulso/api/src/messaging/publisher.js`, `Codigo/Pulso/api/src/messaging/consumer.js`, `Codigo/Pulso/api/src/messaging/idempotency.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/messaging/amqpConnection.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/messaging/topology.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/messaging/publisher.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/messaging/publisher.test.js` | ⚠️ parcial (timeout de 5 s sem teste) |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/messaging/amqpConnection.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/messaging/amqpConnection.test.js` | ✅ coberto |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/messaging/consumer.test.js`, `Codigo/Pulso/api/tests/unit/messaging/idempotency.test.js` | ✅ coberto |
| Scenario 8 | — | ⚠️ lacuna |

## Divergências entre card e código
- ~~As filas só têm dead-letter (sem TTL)~~ — ✅ corrigido (PULSO-TASK-225): TTL por fila aplicado por mensagem (`expiration`: 1 h nos jobs, 24 h nos eventos; `QUEUE_TTL_MS` em `queues.js`). Não se altera `x-message-ttl` nas filas já declaradas porque o `assertQueue` falharia (PRECONDITION_FAILED); mensagem expirada cai na DLQ.
- A PULSO-TASK-153 diz que o prefixo padrão é `local`; o código usa `NODE_ENV` primeiro e só cai em `local` se ele também estiver vazio.
- ~~A idempotência é só em memória por processo~~ — ✅ corrigido (PULSO-TASK-225): `createPersistentIdempotencyStore` grava em `mensagens_processadas` (cache em memória + banco; degrada para memória se o banco falhar) e sobrevive a reinício/várias instâncias.
- ~~O retry republica imediatamente~~ — ✅ corrigido (PULSO-TASK-225): atraso crescente (2 s, 10 s, 30 s) com a mensagem sem ack durante a espera; se a republicação falhar, `nack` com requeue. Continua sem confirmação de publicação (publisher confirms) no canal de consumo.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-225 (BUG-24) — Tornar a idempotência e o retry da mensageria confiáveis — ✅ corrigido: idempotência persistente (tabela `mensagens_processadas`), retry com atraso crescente e TTL por fila
