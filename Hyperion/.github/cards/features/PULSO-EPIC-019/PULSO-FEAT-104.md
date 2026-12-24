---
card_id: "PULSO-FEAT-104"
title: "Catálogo de 76 conquistas, avaliador e badges"
status: "Done"
type: "Feature"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-EPIC-019"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
  - "UX / UI"
---

# [FEATURE] Catálogo de 76 conquistas, avaliador e badges

> **Contexto:** Sprint-9 · Épico PULSO-EPIC-019. O catálogo atual tem 3 itens fixos em `gamificationService.js` e os marcos de streak 3/14/30 só geram notificação, sem conquista. O PO pediu 76 conquistas com badges caprichados.

## 📝 Descrição

Como usuário, eu quero desbloquear conquistas pelo que faço no Pulso e ver cada uma com um badge bonito, o critério e quanto falta, para ter metas pequenas e frequentes.

## 🧱 Estrutura

- **11 categorias:** Primeiros passos, Constância, Registro, Orçamento, Metas, Dívidas, Economia, Conhecimento, Desafios, Viagens e grupos, Elos
- **4 raridades:** Comum (+10 XP), Rara (+25), Épica (+50), Lendária (+100 a +200)
- Cada conquista tem `codigo`, `nome`, `descricao`, `categoria`, `raridade`, `icone` (lucide), `criterio` (tipo + parâmetros), `recompensaXp` e `ordem`
- Lista completa na PULSO-TASK-257

## ✅ Critérios de Aceite

- 76 conquistas no banco (upsert idempotente; os códigos atuais `PRIMEIRA_TRANSACAO`, `STREAK_7` e `PRIMEIRA_META` são mantidos)
- Desbloqueio automático no evento ou no job diário (RN-103), nunca perdido (RN-104)
- Conquistas bloqueadas mostram critério e progresso (`atual`/`alvo`)
- Ao ligar o módulo pela primeira vez, o histórico do usuário desbloqueia o que já foi cumprido **sem** disparar uma enxurrada de notificações (1 notificação de resumo)
- Badges com moldura por raridade e cor por categoria, em claro e escuro

## 🔗 Sub-issues

- PULSO-TASK-257
- PULSO-TASK-258
- PULSO-TASK-259

## 📋 Resumo

### ✅ Concluído
- Catálogo de 76 conquistas em 11 categorias, com raridade, critério e XP; códigos antigos preservados
- Avaliador por eventos, job diário em lotes e sincronização retroativa (1 notificação de resumo)
- `GET /api/gamification/conquistas` com status, data e progresso; `AchievementBadge` e `EloEmblem`
- Spec: `Hyperion/.github/plans/specs/PULSO-EPIC-019/PULSO-FEAT-104-catalogo-de-conquistas/`

### ⏳ Pendente
- Nada
