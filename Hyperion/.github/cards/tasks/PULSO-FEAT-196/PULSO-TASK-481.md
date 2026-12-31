---
card_id: "PULSO-TASK-481"
title: "Tela: Desafios e XP justos"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-196"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Desafios e XP justos

> **Contexto:** Feature PULSO-FEAT-196 · Épico PULSO-EPIC-019 · site

## 🎨 Protótipo

- Pulou demais no quiz: `telas/GmQp.dc.html`
- Hoje em branco: `telas/GmBranco.dc.html`
- Desafios e ranking ligado: `telas/GmDes.dc.html`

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

- [ ] Mínimo de dias ativos e dia sem gasto confirmado (RF-471)
- [ ] Quiz exige respostas (RF-472)
- [ ] Conquistas por quantidade só com lançamentos de mais de 24h (RF-474)
- [ ] Sincronização fora do ranking semanal (RF-475)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-480 — API: Desafios e XP justos
- PULSO-TASK-340 — Gamificação no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
