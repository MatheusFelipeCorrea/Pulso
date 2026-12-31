---
card_id: "PULSO-TASK-541"
title: "Tela: Ajustes de dívidas"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-227"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Ajustes de dívidas

> **Contexto:** Feature PULSO-FEAT-227 · Épico PULSO-EPIC-012 · site

## 🎨 Protótipo

- Dívidas: `telas/Dividas.dc.html`
- Dívida em partes: `telas/DdDet.dc.html`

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

- [ ] Prazo sem erro (RF-644)
- [ ] Avisar depois de vencer (RF-646)
- [ ] Aviso diz quem deve (RF-647)
- [ ] Data do pagamento válida (RF-649)
- [ ] Texto da tela de pagamento correto quando é o usuário que deve
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-540 — API: Ajustes de dívidas
- PULSO-TASK-335 — Dívidas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
