---
card_id: "PULSO-TASK-270"
title: "Rotas do chat, conversas de 30 dias, rate limit e limpeza"
status: "Done"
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

# [TASK] Rotas do chat, conversas de 30 dias, rate limit e limpeza

> **Contexto:** Sprint-10 · Feature PULSO-FEAT-108. Expõe o chat e cuida do ciclo de vida das conversas, no estilo ChatGPT (RF-053, RF-217, RN-129, RN-130).

## 🛠️ Implementação

### `api/prisma/schema.prisma` + migration (MODIFICAR)
- Novo modelo `ConversaChat` (`conversas_chat`): id, usuarioId, titulo (até 80), criadoEm, atualizadoEm; índice (usuarioId, atualizadoEm)
- `MensagemChat` ganha `conversaId String?` (FK com exclusão em cascata) e `metadados Json?` (prévias, vídeos, modo limitado, lote desfeito)
- Migration aditiva; mensagens antigas (sem conversa) são apagadas pelo job de limpeza
- Limite de 50 conversas por usuário (acima disso, `409` pedindo para excluir alguma)

### Rotas `/api/chatbot` (NOVO — CRIAR)

| Método | Rota | Comportamento |
|--------|------|---------------|
| GET | `/conversas` | Lista as conversas do usuário (mais recentes primeiro, com título e data) |
| POST | `/conversas` | Cria uma conversa vazia |
| GET | `/conversas/:id/mensagens` | Mensagens da conversa, em ordem |
| PATCH | `/conversas/:id` | Renomeia (1–80 caracteres) |
| DELETE | `/conversas/:id` | Exclui a conversa e suas mensagens |
| POST | `/mensagens` | `{ conversaId?, mensagem }` (1–1.000 caracteres); sem `conversaId` cria a conversa com o título da primeira mensagem |
| POST | `/lancamentos` | Confirma uma prévia (PULSO-TASK-271) |

- Toda busca filtra por `usuarioId` do token; conversa de outro usuário devolve `404`
- A IA recebe só as últimas 10 mensagens da **conversa aberta**
- `chatbotRateLimit`: 20 mensagens por minuto por usuário (RN-129)
- Logout **não** apaga conversas (RN-130 revisada)
- Job `chatbot-cleanup` (diário) apaga conversas com última atividade há mais de 30 dias e mensagens órfãs

## ✅ Critérios de Aceite

- Testes de integração das rotas (auth, validação, 429, isolamento entre usuários, limite de conversas)
- Teste do job (30 dias) e da exclusão em cascata

## 📋 Resumo

### ✅ Concluído
- Implementada e testada na Sprint-10 (PR #672)

### ⏳ Pendente
- Nada
