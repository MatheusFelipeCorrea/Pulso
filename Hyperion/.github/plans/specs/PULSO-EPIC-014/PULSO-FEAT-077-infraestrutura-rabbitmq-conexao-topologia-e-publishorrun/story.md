# Infraestrutura RabbitMQ (conexão, topologia e publishOrRun)

- **Card:** PULSO-FEAT-077 · **Épico:** PULSO-EPIC-014 · **Sprint:** Sprint-8
- **Entregue em:** PR #615
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RNF-017 · RNF-018 · RNF-021 (refs do épico) · decisões D-007, D-008, D-010

## User Story
Como desenvolvedor da API Pulso, quero uma camada de mensageria reutilizável com conexão única, topologia idempotente e fallback local, para mover jobs e eventos para filas sem quebrar o comportamento quando o broker não existe ou cai.

## Critérios de Aceite (alto nível)
- [x] `amqplib` em uso; `AMQP_URL` e `AMQP_QUEUE_PREFIX` lidos via `config/env.js` (prefixo padrão `NODE_ENV` e, na falta, `local`).
- [x] Uma conexão TCP (`heartbeat: 30`) com dois canais: publicação (confirm channel) e consumo (`prefetch(5)`).
- [x] Topologia declarada a cada conexão: exchange topic `pulso.jobs`, DLQ `${prefix}.dlq` e 15 filas `${prefix}.${nome}` com dead-letter para a DLQ (16 filas no total).
- [x] `publishOrRun` executa o handler local quando o broker não está pronto ou a publicação falha/expira (5 s).
- [x] Reconexão automática com backoff exponencial (1 s, 2 s, 4 s… até 60 s) e logs claros; sem `AMQP_URL` o módulo fica `disabled` sem lançar erro.
- [x] Consumidor com retry limitado (header `x-retries`, máx. 3), DLQ ao exceder e deduplicação por `messageId`.
- [x] Encerramento gracioso: `messaging.stop()` chamado no `shutdown` (SIGTERM/SIGINT) do `server.js`.
- [ ] Política de TTL por fila no catálogo (prevista na PULSO-TASK-154): não implementada.

## Fora de Escopo
- Migração dos jobs para as filas (PULSO-FEAT-078) e filas de eventos (PULSO-FEAT-079).
- Escalonamento horizontal e persistência da chave de idempotência fora da memória.
