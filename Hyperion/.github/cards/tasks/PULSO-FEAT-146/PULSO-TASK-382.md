---
card_id: "PULSO-TASK-382"
title: "Tela: Contas fixas e quem paga"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-146"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Contas fixas e quem paga

> **Contexto:** Feature PULSO-FEAT-146 · Épico PULSO-EPIC-024 · site

## 🎨 Protótipo

- Contas fixas: `telas/CaFixas.dc.html`
- Contas fixas (celular): `telas/CelCa2.dc.html`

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

- [ ] Contas fixas aparecem todo mês já divididas, para confirmar o pagamento — RF-178
- [ ] Quem paga cada conta, com aviso — RF-283
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-381 — API: Contas fixas e quem paga
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
