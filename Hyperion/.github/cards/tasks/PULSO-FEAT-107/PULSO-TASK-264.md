---
card_id: "PULSO-TASK-264"
title: "Página, cards de streak, elo e conquistas e banner do desafio"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-107"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Página, cards de streak, elo e conquistas e banner do desafio

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-107. Esqueleto da tela e primeira dobra do protótipo.

## 🛠️ Implementação

### `web/src/pages/AchievementsPage.jsx` (NOVO — CRIAR) + rota em `App.jsx`
- Substitui o `pages/Achievements.jsx` vazio (apagar); remover `/achievements` da lista do `InDevelopmentPage`
- Hook `useGamification` (resumo + recarregar)

### `StreakCounter/StreakCounter.jsx` (EXISTENTE, vazio — MODIFICAR)
- Chama com animação de "fogo" (CSS), "12 dias consecutivos", "Maior: 30 dias"; estado "em risco" (chama fraca + "Faça o quiz ou registre algo hoje") e estado zerado ("Comece hoje")

### `FinancialLevel/FinancialLevel.jsx` (EXISTENTE, vazio — MODIFICAR)
- `EloEmblem`, "Ouro III", barra de XP (`3.150 / 3.500 XP`) e "Faltam 350 XP para Ouro II"; no Lendário I, "Elo máximo"

### `web/src/components/features/gamification/AchievementsSummary.jsx` (NOVO — CRIAR)
- "21 de 76 desbloqueadas" + 12 mini badges (recentes primeiro, completando com bloqueadas)

### `MonthlyChallenge/MonthlyChallenge.jsx` (EXISTENTE, vazio — MODIFICAR)
- Banner "Desafio de Dezembro": título, descrição, barra, recompensa (+200 XP) e dias restantes; estado concluído com selo

## ✅ Critérios de Aceite

- Layout do protótipo no desktop; cards empilham no mobile
- Barras com `role="progressbar"` e valores acessíveis
- Testes de render com os estados (ativo, em risco, zerado, elo máximo, desafio concluído)

## 📋 Resumo

### ✅ Concluído
- `AchievementsPage`, `StreakCounter`, `FinancialLevel`, `AchievementsSummary` e `MonthlyChallenge`, com `GamificationBlock` (carregando/vazio/erro) e `useGamification`

### ⏳ Pendente
- Nada
