---
card_id: "PULSO-EPIC-014"
title: "Mensageria e Tempo Real"
status: "In Progress"
type: "Epic"
priority: "Highest"
sprint: "Sprint-8"
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Infraestrutura"
  - "Mensageria"
  - "Tempo Real"
---

# [EPIC] Mensageria e Tempo Real

> **Contexto:** Fase 3 do plano de dez/2026 (**Sprint-8**). Hoje os 11 jobs rodam apenas via `node-cron` dentro do processo da API, as notificações usam polling de 30 s (`useNotifications`) e o chat de grupo usa `setInterval` (`GroupDetailPage`). Este épico introduz RabbitMQ (CloudAMQP) com **uma fila por job** e fallback local, e Socket.IO para tempo real.

**Refs:** RNF-017 · RNF-018 · RNF-019 · RNF-021 · decisões D-007, D-008, D-010

## 🎯 Objetivos

- Conexão AMQP **singleton** (1 conexão TCP, 2 canais: publish e consume com prefetch ~5), respeitando o limite de 20 conexões do plano Little Lemur
- Topologia: exchange topic `pulso.jobs`, DLQ `pulso.dlq` e **16 filas dedicadas** com prefixo de ambiente (`AMQP_QUEUE_PREFIX` = `local` | `dev` | `prod`)
- `publishOrRun(queue, payload)`: se o broker estiver indisponível, executa o job **localmente** (comportamento atual preservado)
- Consumidores **idempotentes**, com retry limitado e DLQ
- Socket.IO com JWT (cookie/handshake), salas `user:{id}` e `group:{grupoId}`
- Notificações e chat de grupo em tempo real, mantendo polling apenas como fallback de reconexão

## 📬 Catálogo de filas

**Jobs (11):**
- `budget-alert`
- `debt-alert`
- `debt-cleanup`
- `expense-split-cleanup`
- `recurring-transactions`
- `reminder-alert`
- `reminder-recurrence`
- `token-cleanup`
- `unverified-cleanup`
- `notification-cleanup`
- `chat-cleanup`

**Eventos (4):**
- `event.notification`
- `event.email`
- `event.calendar-sync`
- `event.ai-insights`

**Dead-letter (1):** `dlq`

## 🚫 Fora de escopo

- Roteador de IA (Fase 4) — apenas a fila `event.ai-insights` fica criada com consumidor stub
- App mobile (RF-201 a RF-204)
- Escalonamento horizontal (Socket.IO Redis adapter) — 1 instância no Render Free

## ⚠️ Regras

- Não quebrar o comportamento atual: sem `AMQP_URL` tudo continua funcionando como hoje (cron local)
- Prefixo de fila obrigatório para isolar dev e prod no mesmo broker
- Nenhum segredo no repositório

## 🔗 Sub-issues

- PULSO-FEAT-077
- PULSO-FEAT-078
- PULSO-FEAT-079
- PULSO-FEAT-080
- PULSO-FEAT-081
- PULSO-FEAT-082
- PULSO-FEAT-083

## 📋 Resumo

### ✅ Concluído
- Infra provisionada na Fase 2 (CloudAMQP prod/dev, Render, Neon)

### ⏳ Pendente
- Implementar todas as features acima na **Sprint-8**
