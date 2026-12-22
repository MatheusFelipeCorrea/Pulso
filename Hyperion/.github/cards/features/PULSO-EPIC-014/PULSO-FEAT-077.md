---
card_id: "PULSO-FEAT-077"
title: "Infraestrutura RabbitMQ (conexão, topologia e publishOrRun)"
status: "Done"
type: "Feature"
priority: "Highest"
sprint: "Sprint-8"
story_points: null
reporter: null
parent: "PULSO-EPIC-014"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Infraestrutura"
  - "Mensageria"
---

# [FEATURE] Infraestrutura RabbitMQ (conexão, topologia e publishOrRun)

> **Contexto:** Sprint-8 · Épico PULSO-EPIC-014 (Mensageria e Tempo Real).

## 📝 Descrição

Criar a camada de mensageria reutilizável: conexão singleton, declaração idempotente da topologia e API `publishOrRun`.

## ✅ Critérios de Aceite

- `amqplib` adicionado e `AMQP_URL`/`AMQP_QUEUE_PREFIX` lidos via `env.js`
- Uma única conexão TCP e dois canais (publish/consume)
- Topologia declarada no boot (exchange, 16 filas, DLQ) de forma idempotente
- `publishOrRun` executa o handler local quando o broker está indisponível
- Reconexão automática com backoff e log claro

## 🔗 Sub-issues

- PULSO-TASK-153
- PULSO-TASK-154
- PULSO-TASK-155

## 📋 Resumo

### ✅ Concluído
- Escopo definido e decisões registradas (D-007, D-008, D-010)

### ✅ Entregue
- Implementado e testado na Sprint-8 (PR #615)
