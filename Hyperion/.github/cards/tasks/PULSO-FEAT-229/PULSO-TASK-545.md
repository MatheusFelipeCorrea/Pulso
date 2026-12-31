---
card_id: "PULSO-TASK-545"
title: "Tela: Acordos"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-229"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Acordos

> **Contexto:** Feature PULSO-FEAT-229 · Épico PULSO-EPIC-012 · site

## 🎨 Protótipo

- Dívida em partes: `telas/DdDet.dc.html`
- Combinou outra data: `telas/DdDat.dc.html`
- Pagou de outro jeito: `telas/DdOut.dc.html`
- Dívida em partes (celular): `telas/CelDdD.dc.html`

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

- [ ] Parcelar (RF-650)
- [ ] Remarcar o prazo (RF-652)
- [ ] Perdoar (RF-653)
- [ ] Somar ao empréstimo (RF-656)
- [ ] Abater sem dinheiro (RF-657)
- [ ] Juntar dívidas (RF-658)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-544 — API: Acordos
- PULSO-TASK-335 — Dívidas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
