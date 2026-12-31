---
card_id: "PULSO-TASK-611"
title: "Tela: Insights novos: seu dinheiro por outros ângulos"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-277"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Insights novos: seu dinheiro por outros ângulos

> **Contexto:** Feature PULSO-FEAT-277 · Épico PULSO-EPIC-013 · site

## 🎨 Protótipo

- Insights: `telas/Insights.dc.html`
- Insights, com alguns escondidos: `telas/AsEsc.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/InsightsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/insights/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/insightService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Três abas: Esse mês, Pra frente e Seus hábitos; cada quadro tem um "Por quê?"
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Os insights devem mostrar o caminho do dinheiro, da renda até cada categoria (RF-841)
- [ ] Os insights devem mostrar quantos dias de trabalho cada categoria custou (RF-842)
- [ ] Os insights devem mostrar o gasto por dia da semana e os lugares em que mais se gasta (RF-843)
- [ ] Os insights devem mostrar por quanto tempo o dinheiro dura se a renda parar (RF-844)
- [ ] Os insights devem mostrar se os hábitos do usuário ficaram mais caros (RF-845)
- [ ] O usuário deve poder simular o futuro com mudanças de renda e gasto (RF-846)
- [ ] O usuário deve poder transformar um insight em desafio (RF-847)
- [ ] O usuário deve poder perguntar ao assistente a partir de um gráfico (RF-848)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-610 — API: Insights novos: seu dinheiro por outros ângulos
- PULSO-TASK-330 — Insights no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
