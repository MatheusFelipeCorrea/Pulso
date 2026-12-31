---
card_id: "PULSO-TASK-390"
title: "Tela: Dependentes, mesada, assistente e lista de compras"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-150"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Dependentes, mesada, assistente e lista de compras

> **Contexto:** Feature PULSO-FEAT-150 · Épico PULSO-EPIC-024 · site

## 🎨 Protótipo

- Família com caixinha: `telas/CaMae.dc.html`
- Dependente e mesada: `telas/CaMaeG.dc.html`
- Gastos: `telas/CaGastos.dc.html`
- Família (celular): `telas/CelCaMae.dc.html`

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

- [ ] Dependentes sem conta e custo de cada um — RF-299
- [ ] Mesada — RF-300
- [ ] Registro pelo assistente — RF-301
- [ ] Lista de compras que vira despesa — RF-302
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-389 — API: Dependentes, mesada, assistente e lista de compras
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
