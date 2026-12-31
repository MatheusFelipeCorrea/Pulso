---
card_id: "PULSO-TASK-424"
title: "Tela: Planejamento dos aportes"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-167"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Planejamento dos aportes

> **Contexto:** Feature PULSO-FEAT-167 · Épico PULSO-EPIC-004 · site

## 🎨 Protótipo

- Dar um jeito na atrasada: `telas/MtJeito.dc.html`
- Distribuir nas metas: `telas/MtDistr.dc.html`
- Virou o mês, sobrou: `telas/MtVirada.dc.html`
- Distribuir nas metas: `telas/Distribui.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/GoalsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/goals/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/metaService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- O controle de quanto guardar por mês move a data de chegada de cada meta
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Aporte programado a confirmar (RF-357)
- [ ] No ritmo ou atrasada, com opções de ajuste (RF-358)
- [ ] Simulador de data (RF-359)
- [ ] Aviso quando as metas não cabem na sobra (RF-360)
- [ ] Sugestão de distribuição da sobra (RF-361)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-423 — API: Planejamento dos aportes
- PULSO-TASK-331 — Metas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
