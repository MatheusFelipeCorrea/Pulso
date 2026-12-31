---
card_id: "PULSO-TASK-549"
title: "Tela: Dívidas fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-231"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Dívidas fase 2

> **Contexto:** Feature PULSO-FEAT-231 · Épico PULSO-EPIC-012 · site

## 🎨 Protótipo

- Dívidas, banco: `telas/DdBan.dc.html`
- Nova dívida de banco: `telas/DdBn.dc.html`
- Coisas emprestadas: `telas/DdCoi.dc.html`
- Banco (celular): `telas/CelDdB.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/DebtsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/debts/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/debtService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Juros (RF-660)
- [ ] Comprovante (RF-661)
- [ ] Recibo em PDF (RF-662)
- [ ] Empréstimo bancário e financiamento (RF-663)
- [ ] Plano de quitação (RF-664)
- [ ] Empréstimo de objeto (RF-665)
- [ ] Quanto consigo emprestar (RF-666)
- [ ] Histórico da pessoa (RF-667)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-548 — API: Dívidas fase 2
- PULSO-TASK-335 — Dívidas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
