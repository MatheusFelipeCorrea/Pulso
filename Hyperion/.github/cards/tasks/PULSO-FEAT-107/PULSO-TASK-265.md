---
card_id: "PULSO-TASK-265"
title: "Vitrine animada e painel de todas as conquistas"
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
  - "Acessibilidade"
---

# [TASK] Vitrine animada e painel de todas as conquistas

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-107. O PO imagina as conquistas "meio que scrolladas" numa faixa animada (RF-083).

## 🛠️ Implementação

### `web/src/components/features/gamification/AchievementsList/AchievementsList.jsx` (EXISTENTE, vazio — MODIFICAR)
- Duas faixas em loop infinito (CSS `@keyframes` + lista duplicada), em sentidos opostos e velocidades diferentes; a de cima com desbloqueadas, a de baixo com as próximas (bloqueadas com mais progresso)
- Bordas com fade; pausa no hover e no foco; rolar à mão para o loop (sem botão de pausa)
- `prefers-reduced-motion` → grade estática rolável

### `AchievementCard/AchievementCard.jsx` (EXISTENTE, vazio — MODIFICAR)
- `AchievementBadge` + nome + data (desbloqueada) ou critério e progresso (bloqueada)

### `web/src/components/features/gamification/AllAchievementsModal.jsx` (NOVO — CRIAR)
- "Ver todas": grade das 76 agrupada por categoria; filtros (status, categoria, raridade) e busca; contador por categoria ("Metas 3/8")
- Detalhe ao clicar: badge grande, descrição, critério, XP e progresso

### API
- `GET /api/gamification/conquistas` (NOVO na `gamificationRoutes`): catálogo + status + progresso do usuário

## ✅ Critérios de Aceite

- Animação a 60 fps (só `transform`), sem rolagem horizontal da página
- Teclado percorre os cards da vitrine; leitores de tela não leem a lista duplicada (`aria-hidden` na cópia)
- Testes dos filtros e do detalhe

## 📋 Resumo

### ✅ Concluído
- `AchievementsList` (duas faixas em loop, pausa, cópias `aria-hidden`/`inert`) e `AllAchievementsModal` (filtros, busca sem acento, contadores e detalhe)

### ⏳ Pendente
- Nada
