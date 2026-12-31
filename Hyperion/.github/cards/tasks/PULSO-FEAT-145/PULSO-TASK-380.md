---
card_id: "PULSO-TASK-380"
title: "Tela: Divisão e rateio"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-145"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Divisão e rateio

> **Contexto:** Feature PULSO-FEAT-145 · Épico PULSO-EPIC-024 · site

## 🎨 Protótipo

- Ajustes: `telas/CaAjuste.dc.html`
- O seu exemplo, num casal: `telas/CaCasal.dc.html`
- O acerto do seu exemplo: `telas/CaCasalA.dc.html`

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

- [ ] Dividir igual ou proporcional — RF-176
- [ ] Divisão padrão por categoria — RF-282
- [ ] Mudança de divisão vale só para a frente — RF-290
- [ ] Despesa só entre alguns membros — RF-295
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-379 — API: Divisão e rateio
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
