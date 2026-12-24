---
card_id: "PULSO-TASK-270"
title: "Rotas do chat, histórico de 24 h, rate limit e limpeza"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-FEAT-108"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
  - "Regra de Negócio"
---

# [TASK] Rotas do chat, histórico de 24 h, rate limit e limpeza

> **Contexto:** Sprint-10 · Feature PULSO-FEAT-108. Expõe o chat e cuida do ciclo de vida das mensagens (RF-053, RN-129, RN-130).

## 🛠️ Implementação

### `api/prisma/schema.prisma` + migration (EXISTENTE — MODIFICAR)
- `MensagemChat` ganha `metadados Json?` (prévia de lançamento, vídeos, modo limitado). Migration aditiva

### Rotas `/api/chatbot` (NOVO — CRIAR)

| Método | Rota | Comportamento |
|--------|------|---------------|
| GET | `/mensagens` | Mensagens das últimas 24 h, em ordem |
| POST | `/mensagens` | `{ mensagem }` (1–1.000 caracteres) → resposta do assistente |
| DELETE | `/mensagens` | Limpa a conversa |
| POST | `/lancamentos` | Confirma uma prévia (PULSO-TASK-271) |

- `chatbotRateLimit`: 20 mensagens por minuto por usuário (RN-129)
- Logout (`authService`) apaga as mensagens do usuário (RN-130)
- Job `chatbot-cleanup` (de hora em hora) apaga mensagens com mais de 24 h

## ✅ Critérios de Aceite

- Testes de integração das rotas (auth, validação, 429)
- Teste do job e da limpeza no logout

## 📋 Resumo

### ✅ Concluído
- Contrato das rotas definido

### ⏳ Pendente
- Implementar
