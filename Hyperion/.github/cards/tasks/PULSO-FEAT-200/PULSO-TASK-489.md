---
card_id: "PULSO-TASK-489"
title: "Tela: Gamificação fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-200"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Gamificação fase 2

> **Contexto:** Feature PULSO-FEAT-200 · Épico PULSO-EPIC-019 · site

## 🎨 Protótipo

- Coleção, molduras e trilha: `telas/GmCol.dc.html`
- Desafiar alguém: `telas/GmJn.dc.html`
- Treinar as que errou: `telas/GmQt.dc.html`
- A retrospectiva: `telas/Retro.dc.html`
- Coleção (celular): `telas/CelGmCol.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/AchievementsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/gamification/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/gamificationService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Recompensas visuais (RF-486)
- [ ] Ranking entre amigos (RF-487)
- [ ] Retrospectiva (RF-488)
- [ ] Revisar erros do quiz (RF-489)
- [ ] Trilhas (RF-490)
- [ ] Desafios sazonais (RF-491)
- [ ] Desafios em casal ou grupo (RF-492)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-488 — API: Gamificação fase 2
- PULSO-TASK-340 — Gamificação no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
