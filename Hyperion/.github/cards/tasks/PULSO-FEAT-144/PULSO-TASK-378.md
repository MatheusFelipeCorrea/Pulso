---
card_id: "PULSO-TASK-378"
title: "Tela: Lançamentos da casa e privacidade"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-144"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Lançamentos da casa e privacidade

> **Contexto:** Feature PULSO-FEAT-144 · Épico PULSO-EPIC-024 · site

## 🎨 Protótipo

- Gastos: `telas/CaGastos.dc.html`
- Novo gasto da casa: `telas/CaGasto.dc.html`
- Um gasto por dentro: `telas/CaDet.dc.html`
- Gasto contestado: `telas/CaCont.dc.html`
- Gastos (celular): `telas/CelCa1.dc.html`
- Novo gasto (celular): `telas/CelCaGasto.dc.html`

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

- [ ] Separar o que é compartilhado do que é individual — RF-175
- [ ] Marcar "é da casa" no próprio lançamento, inclusive no cartão — RF-281
- [ ] Contestar lançamento antes do acerto — RF-291
- [ ] Histórico de alterações — RF-292
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-377 — API: Lançamentos da casa e privacidade
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
