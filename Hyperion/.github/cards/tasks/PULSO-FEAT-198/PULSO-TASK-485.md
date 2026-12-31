---
card_id: "PULSO-TASK-485"
title: "Tela: Missões e XP por hábitos"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-198"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Missões e XP por hábitos

> **Contexto:** Feature PULSO-FEAT-198 · Épico PULSO-EPIC-019 · site

## 🎨 Protótipo

- Gamificação: `telas/Gamificacao.dc.html`
- Extrato de XP: `telas/GmJx.dc.html`
- Gamificação (celular): `telas/CelGmHoje.dc.html`
- Extrato de XP (celular): `telas/CelGmJx.dc.html`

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

- [ ] Rebalancear XP (RF-473)
- [ ] Missões semanais (RF-479)
- [ ] XP por hábitos (RF-480)
- [ ] Extrato de XP (RF-481)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-484 — API: Missões e XP por hábitos
- PULSO-TASK-340 — Gamificação no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
