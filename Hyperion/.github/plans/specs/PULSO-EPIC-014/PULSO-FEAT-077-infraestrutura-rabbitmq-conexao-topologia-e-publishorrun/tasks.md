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
- A PULSO-TASK-154 prevê política de TTL por fila no catálogo; as filas só têm dead-letter (sem `x-message-ttl`).
- A PULSO-TASK-153 diz que o prefixo padrão é `local`; o código usa `NODE_ENV` primeiro e só cai em `local` se ele também estiver vazio.
- A idempotência é só em memória por processo: reinício da API ou mais de uma instância perde a deduplicação.
- O retry republica imediatamente pelo canal de consumo (sem atraso entre tentativas e sem confirmação de publicação).

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-225 (BUG-24) — Tornar a idempotência e o retry da mensageria confiáveis
