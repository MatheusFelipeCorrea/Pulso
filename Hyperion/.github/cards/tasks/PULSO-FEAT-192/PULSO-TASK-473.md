---
card_id: "PULSO-TASK-473"
title: "Tela: Períodos e filtros"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-192"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Períodos e filtros

> **Contexto:** Feature PULSO-FEAT-192 · Épico PULSO-EPIC-018 · site

## 🎨 Protótipo

- Escolher período: `telas/Periodo.dc.html`
- Só Alimentação e Lazer, no VR e no cartão: `telas/RlFil.dc.html`
- As datas que você quiser: `telas/RlLivre.dc.html`
- Relatórios com filtro (celular): `telas/CelRlFil.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/ReportsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/reports/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/reportService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Período personalizado (RF-455)
- [ ] Filtros por recurso e categoria (RF-456)
- [ ] Comparar dois períodos (RF-457)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-472 — API: Períodos e filtros
- PULSO-TASK-329 — Relatórios no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
