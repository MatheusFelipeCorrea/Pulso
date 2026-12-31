---
card_id: "PULSO-TASK-386"
title: "Tela: Orçamento, metas, caixinha e resumo"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-148"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Orçamento, metas, caixinha e resumo

> **Contexto:** Feature PULSO-FEAT-148 · Épico PULSO-EPIC-024 · site

## 🎨 Protótipo

- Resumo: `telas/CaResumo.dc.html`
- Caixinha e metas: `telas/CaCaixa.dc.html`
- Colocar na caixinha: `telas/CaPoe.dc.html`
- Resumo (celular): `telas/CelCa4.dc.html`
- Caixinha e metas (celular): `telas/CelCa5.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/HouseholdPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/household/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/householdService.js` (NOVO — CRIAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Orçamento conjunto, preservando a privacidade — RF-177
- [ ] Metas compartilhadas — RF-285
- [ ] Caixinha comum, com aportes e gastos — RF-294
- [ ] Quanto a casa custa e quem contribuiu — RF-297
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-385 — API: Orçamento, metas, caixinha e resumo
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
