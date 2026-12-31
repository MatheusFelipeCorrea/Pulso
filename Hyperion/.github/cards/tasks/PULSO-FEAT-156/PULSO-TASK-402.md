---
card_id: "PULSO-TASK-402"
title: "Tela: Entender e agir"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-156"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Entender e agir

> **Contexto:** Feature PULSO-FEAT-156 · Épico PULSO-EPIC-002 · site

## 🎨 Protótipo

- A nota aberta: `telas/DbNota.dc.html`
- A nota de saúde: `telas/NotaSaude.dc.html`
- Os primeiros passos: `telas/PrimeiraVez.dc.html`
- Complete seu Pulso, as contas: `telas/DbNovo.dc.html`
- Os 4 passos prontos: `telas/DbTopo.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/DashboardPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/dashboard/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/dashboardService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Saúde financeira mostra o que soma, o que tira e como melhorar (RF-323)
- [ ] Primeiros passos para quem não tem dados (RF-324)
- [ ] Clique na categoria abre as transações filtradas (RF-325)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-401 — API: Entender e agir
- PULSO-TASK-323 — Início no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
