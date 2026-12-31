---
card_id: "PULSO-TASK-483"
title: "Tela: Streak que não desanima"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-197"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Streak que não desanima

> **Contexto:** Feature PULSO-FEAT-197 · Épico PULSO-EPIC-019 · site

## 🎨 Protótipo

- E ontem, gastou?: `telas/GmOntem.dc.html`
- Sequência em pausa: `telas/GmPausa.dc.html`
- Usei um protetor: `telas/GmProt.dc.html`
- Pausar: `telas/GmJp.dc.html`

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

- [ ] Aviso de streak em risco (RF-476)
- [ ] "Hoje não gastei nada" (RF-477)
- [ ] Protetor de streak (RF-478)
- [ ] Modo pausa (RF-485)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-482 — API: Streak que não desanima
- PULSO-TASK-340 — Gamificação no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
