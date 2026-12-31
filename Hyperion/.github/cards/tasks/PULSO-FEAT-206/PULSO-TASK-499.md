---
card_id: "PULSO-TASK-499"
title: "Tela: Entrada segura e avisos"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-206"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Entrada segura e avisos

> **Contexto:** Feature PULSO-FEAT-206 · Épico PULSO-EPIC-008 · site

## 🎨 Protótipo

- Entrar com código: `telas/GpEn.dc.html`
- Convidar: `telas/GpCv.dc.html`
- Avisos do grupo: `telas/GpAv.dc.html`
- Pessoas: `telas/GpPs.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/GroupsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/pages/GroupDetailPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/groups/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/grupoService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [x] Código de convite novo quando alguém é removido (RF-523)
- [ ] Aprovar entrada (RF-524)
- [ ] Escolher avisos (RF-537)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-498 — API: Entrada segura e avisos
- PULSO-TASK-336 — Grupos e página do grupo no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
