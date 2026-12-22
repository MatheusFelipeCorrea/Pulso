# Migração dos 11 jobs para filas

- **Card:** PULSO-FEAT-078 · **Épico:** PULSO-EPIC-014 · **Sprint:** Sprint-8
- **Entregue em:** PR #616
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RNF-017 · RNF-018 (refs do épico) · decisões D-007, D-008, D-010

## User Story
Como mantenedor da API Pulso, quero que o agendador apenas publique os 11 jobs em filas dedicadas e que consumidores os executem, para tirar o trabalho pesado do ciclo do `node-cron` sem perder o funcionamento atual quando não há broker.

## Critérios de Aceite (alto nível)
- [x] Catálogo único (`jobs/registry.js`) com 11 jobs, cada um com fila própria e consumidor registrado no boot (`registerJobConsumers`).
- [x] `node-cron` chama `dispatchJob`, que usa `publishOrRun`: com broker publica e retorna `{ queued: true, messageId }`; sem broker roda o job localmente e devolve o resultado.
- [x] Consumidor executa o job uma única vez por `messageId` (reentrega da mesma mensagem não reexecuta).
- [x] `/api/cron/tick` e `/api/cron/daily` continuam funcionando (protegidos por `CRON_SECRET`), agora via `dispatchJob`.
- [x] Regras de negócio dos jobs inalteradas (o consumidor chama a função `run*` existente).
- [ ] Idempotência garantida entre reinícios/instâncias: a deduplicação é só em memória; reexecuções com mensagens novas dependem das checagens de duplicidade de cada job.

## Fora de Escopo
- Filas de eventos (PULSO-FEAT-079).
- Alterar horários ou regras dos jobs.
