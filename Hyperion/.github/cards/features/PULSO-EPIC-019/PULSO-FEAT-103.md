---
card_id: "PULSO-FEAT-103"
title: "Motor de gamificação: XP, elos, streak e módulo opcional"
status: "Backlog"
type: "Feature"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-EPIC-019"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
  - "Regra de Negócio"
  - "API"
---

# [FEATURE] Motor de gamificação: XP, elos, streak e módulo opcional

> **Contexto:** Sprint-9 · Épico PULSO-EPIC-019. Hoje o XP só sobe por 3 conquistas fixas, o `nivel` nunca muda, o streak usa o fuso do servidor (UTC no Render) e o `gamificacaoAtiva` é ignorado. Esta feature é a base de todas as outras do épico.

## 📝 Descrição

Como usuário, eu quero que meu XP, meu elo e meu streak reflitam o que eu faço no Pulso, e que eu possa desligar a gamificação sem perder nada, para me manter motivado do meu jeito.

## 🔌 Contrato

### `GET /api/gamification/resumo`

```json
{
  "ativa": true,
  "streak": { "atual": 12, "recorde": 30, "ativoHoje": true, "emRisco": false },
  "xp": { "total": 3150, "elo": { "tier": "OURO", "divisao": "III", "rotulo": "Ouro III", "inicio": 2700, "proximo": { "rotulo": "Ouro II", "xp": 3500 }, "progresso": 56.25 } },
  "conquistas": { "desbloqueadas": 21, "total": 76, "recentes": [{ "codigo": "STREAK_7", "nome": "7 dias seguidos", "icone": "Flame", "raridade": "RARA", "desbloqueadaEm": "2026-12-20T13:10:00Z" }] },
  "desafio": { "titulo": "Gaste 10% menos em Delivery", "progresso": 52, "recompensaXp": 200, "diasRestantes": 8, "concluido": false },
  "quizHoje": { "status": "PENDENTE", "respondidas": 0, "total": 7 },
  "dica": { "id": "…", "texto": "…", "tema": "ORCAMENTO" }
}
```

### `GET /api/gamification/historico?dias=7`
Eventos de XP (origem, descrição, XP, data), mais recentes primeiro.

### `GET|PATCH /api/gamification/preferencias`
`{ "ativa": boolean }`. Reaproveitado depois por Configurações e onboarding.

## ✅ Critérios de Aceite

- Elo calculado do XP total (função pura, tabela do épico); a coluna `nivel` fica sem uso (comentada no código, sem apagar)
- XP gravado em histórico (`EventoXp`) e idempotente por evento
- Streak no fuso de São Paulo; dia ativo = transação **ou** quiz; na leitura, streak sem atividade ontem nem hoje aparece como 0
- Com `gamificacaoAtiva = false`: nenhum XP, streak, conquista, desafio ou notificação; ao religar, o progresso anterior volta intacto (o streak recomeça)
- Endpoints com `authMiddleware`; com o módulo desligado, `resumo` responde `{ ativa: false }`
- Testes unitários e de integração

## 🔗 Sub-issues

- PULSO-TASK-254
- PULSO-TASK-255
- PULSO-TASK-256

## 📋 Resumo

### ⏳ Pendente
- Tudo
