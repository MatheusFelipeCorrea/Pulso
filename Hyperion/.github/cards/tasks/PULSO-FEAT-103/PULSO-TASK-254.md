---
card_id: "PULSO-TASK-254"
title: "Modelo de dados, XP idempotente e cálculo de elo"
status: "Done"
type: "Task"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-103"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
  - "Regra de Negócio"
---

# [TASK] Modelo de dados, XP idempotente e cálculo de elo

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-103. Base de dados e regras de XP/elo usadas por todo o épico.

## 🛠️ Implementação

### `api/prisma/schema.prisma` + migration (EXISTENTE — MODIFICAR)
- `EventoXp` (NOVO): `id`, `usuarioId`, `origem` (enum `OrigemXp`: `TRANSACAO`, `QUIZ_ACERTO`, `QUIZ_CONCLUIDO`, `QUIZ_PERFEITO`, `META_CONCLUIDA`, `DESAFIO`, `CONQUISTA`), `xp`, `descricao`, `referenciaId`, `dia` (`@db.Date`, São Paulo), `criadoEm`; `@@unique([usuarioId, origem, referenciaId])`; `@@index([usuarioId, criadoEm(sort: Desc)])`
- `Conquista` (EXISTENTE): + `categoria`, `raridade` (enum `RaridadeConquista`), `ordem`
- `Sequencia` (EXISTENTE): + `ultimoDiaAtivo` (`@db.Date`); `nivel` permanece no banco, sem uso (comentar no código)
- Migration só aditiva; nada é apagado

### `api/src/services/gamification/eloService.js` (NOVO — CRIAR)
- `ELOS` (tabela do épico) e `calcularElo(xp)` → `{ tier, divisao, rotulo, inicio, proximo, progresso }` (função pura)

### `api/src/services/gamification/xpService.js` (NOVO — CRIAR)
- `concederXp(usuarioId, { origem, xp, referenciaId, descricao }, tx?)`: cria `EventoXp` + `increment` em `Sequencia.xp` na mesma transação; `P2002` (duplicado) = no-op
- Limite de 3 eventos `TRANSACAO` por dia (São Paulo)
- Respeita `gamificacaoAtiva` (desligado → no-op)
- Ao mudar de elo: notificação `CONQUISTA` "Você subiu para Ouro III!" e avaliação das conquistas de elo

### `api/src/services/gamificationService.js` (EXISTENTE — MODIFICAR)
- `desbloquearConquista` passa a usar `concederXp` (o `updateMany` direto vira comentário)

## 📐 Regras de Negócio

- XP por ação conforme a tabela do épico; marcos de streak dão XP só pela conquista
- XP e elo nunca diminuem
- Conclusão de meta (`metaService`, status `CONCLUIDA`) → +100 XP, uma vez por meta

## ✅ Critérios de Aceite

- `calcularElo` testado nas bordas de todos os 18 degraus (0, 199, 200, …, 23.500+)
- Mesmo evento duas vezes = XP uma vez só
- 4ª transação do dia não dá XP
- Usuário com módulo desligado não recebe XP

## 📋 Resumo

### ✅ Concluído
- Schema e migration aditiva; `nivel` marcado como sem uso no schema
- `eloService.calcularElo` testado nos 18 degraus; `xpService.concederXp` idempotente (P2002 = no-op), limite de 3 transações/dia e notificação ao subir de elo
- `desbloquearConquista` usa `concederXp` (o `updateMany` direto ficou comentado); meta concluída dá +100 XP uma vez

### ⏳ Pendente
- Avaliação das conquistas de elo ao subir: PULSO-TASK-258
