---
card_id: "PULSO-TASK-259"
title: "Badges das conquistas e emblemas dos elos"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-104"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Badges das conquistas e emblemas dos elos

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-104. O PO quer "badges bonitinhas arrumadinhas" e um símbolo para cada elo.

## 🛠️ Implementação

### `web/src/components/features/gamification/AchievementBadge/AchievementBadge.jsx` (NOVO — CRIAR)
- Medalha hexagonal em SVG: moldura pela raridade (Comum cinza, Rara azul, Épica roxa, Lendária dourada com brilho animado), fundo pela cor da categoria e ícone lucide ao centro
- Estados: desbloqueada, bloqueada (cadeado, cinza, com anel de progresso `atual/alvo`) e "nova" (brilho uma vez)
- Tamanhos `sm`, `md`, `lg`; `aria-label` com nome, raridade e estado

### `web/src/components/features/gamification/EloEmblem/EloEmblem.jsx` (NOVO — CRIAR)
- Um emblema SVG por elo (Bronze, Prata, Ouro, Platina, Diamante, Lendário), com formato que evolui (escudo → escudo com asas → coroa) e marcação da divisão (III, II, I)
- Gradientes por elo, legíveis em claro e escuro

### `web/src/utils/gamification/achievementTheme.js` (NOVO — CRIAR)
- Cores por raridade e categoria via tokens `--ds-*` (novos tokens em `pulso-components.css`)

### Placeholders vazios (EXISTENTES — APAGAR os que não forem usados)
- `components/features/gamification/*/*.styles.jsx` e componentes de 0 bytes substituídos

## ✅ Critérios de Aceite

- Página do Design System (`DesignSystemDemo`) mostra todas as raridades, estados e os 18 emblemas
- `prefers-reduced-motion` desliga o brilho
- Teste de render (estado e rótulo acessível)

## 📋 Resumo

### ✅ Concluído
- `AchievementBadge` (hexágono por raridade/categoria, estados nova e bloqueada com progresso), `EloEmblem` (escudo, asas, coroa) e tema em `achievementTheme.js`, com testes

### ⏳ Pendente
- Nada
