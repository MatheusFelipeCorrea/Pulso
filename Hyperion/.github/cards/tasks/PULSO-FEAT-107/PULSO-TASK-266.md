---
card_id: "PULSO-TASK-266"
title: "Dica do dia, card do quiz e histórico de XP"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-107"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "Backend"
  - "UX / UI"
---

# [TASK] Dica do dia, card do quiz e histórico de XP

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-107. Parte de baixo do protótipo (RF-105 e RF-106).

## 🛠️ Implementação

### Backend — dica do dia (`api/src/services/gamification/tipService.js`, NOVO — CRIAR)
- Escolhe 1 dica do banco (PULSO-TASK-260) pelas tags do perfil, semeada por usuário + dia, sem repetir nos últimos 30 dias; entra no `resumo`

### `web/src/components/features/gamification/DailyTip.jsx` (NOVO — CRIAR)
- Ilustração (porquinho com moedas em SVG, animação sutil) + texto da dica + tema

### `web/src/components/features/gamification/DailyQuizCard.jsx` (NOVO — CRIAR)
- "Quiz do dia": pendente ("7 perguntas · até +70 XP" + "Responder quiz"), em andamento ("Continuar · 3 de 7") e concluído ("5 de 7 acertos · +45 XP", botão "Ver respostas"); abre o `DailyQuizModal`

### `web/src/components/features/gamification/XpHistory.jsx` (NOVO — CRIAR)
- Eventos da semana: ícone por origem, descrição, "+5 XP" e data/hora; total da semana no cabeçalho; vazio "Nenhum XP esta semana — que tal o quiz?"

## ✅ Critérios de Aceite

- Ao concluir o quiz, card, histórico, XP e elo da página atualizam sem recarregar
- Testes dos 3 estados do card do quiz e do histórico (com e sem eventos)

## 📋 Resumo

### ✅ Concluído
- `DailyTip` (porquinho em SVG), `DailyQuizCard` (3 estados) e `XpHistory`; `tipService` e `quizHoje` no resumo

### ⏳ Pendente
- Nada
