---
card_id: "PULSO-TASK-605"
title: "Tela: Simular acordo"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-274"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Simular acordo

> **Contexto:** Feature PULSO-FEAT-274 · Épico PULSO-EPIC-012 · site

## 🎨 Protótipo

- Dívidas, banco: `telas/DdBan.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/DebtsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/debts/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/debtService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Compara o acordo com continuar pagando como está
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O usuário deve poder simular a proposta de acordo de uma dívida e comparar com o que paga hoje (RF-837)
- [ ] Ao aceitar o acordo, as parcelas devem entrar nas contas para confirmar (RF-838)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-604 — API: Simular acordo
- PULSO-TASK-335 — Dívidas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
