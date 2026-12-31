---
card_id: "PULSO-TASK-487"
title: "Tela: Do jeito de cada um"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-199"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Do jeito de cada um

> **Contexto:** Feature PULSO-FEAT-199 · Épico PULSO-EPIC-019 · site

## 🎨 Protótipo

- Escolher o desafio: `telas/GmJd.dc.html`
- Ligar e desligar fica só aqui: `telas/GmJa.dc.html`
- Ranking começa desligado: `telas/GmDes0.dc.html`
- Desafios (celular): `telas/CelGmDes.dc.html`
- Escolher o desafio (celular): `telas/CelGmJd.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/AchievementsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/gamification/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/gamificationService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Ligar e desligar a gamificação fica só em Configurações
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Escolher e trocar o desafio (RF-482)
- [ ] Ligar e desligar por parte (RF-483)
- [ ] Economia gerada pelos desafios (RF-484)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-486 — API: Do jeito de cada um
- PULSO-TASK-340 — Gamificação no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
