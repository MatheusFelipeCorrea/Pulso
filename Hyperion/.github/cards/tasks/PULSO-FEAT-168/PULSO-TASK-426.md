---
card_id: "PULSO-TASK-426"
title: "Tela: Criar e acompanhar"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-168"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Criar e acompanhar

> **Contexto:** Feature PULSO-FEAT-168 · Épico PULSO-EPIC-004 · site

## 🎨 Protótipo

- Nova meta: `telas/NovaMeta.dc.html`
- Metade do caminho: `telas/MtMarco.dc.html`
- Desenhos pra meta: `telas/DsMeta.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/GoalsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/goals/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/metaService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Cada meta tem um desenho próprio
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Marcos de 25%, 50% e 75% (RF-362)
- [ ] Anotação de onde o dinheiro está (RF-363)
- [ ] Modelos de meta (RF-364)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-425 — API: Criar e acompanhar
- PULSO-TASK-331 — Metas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
