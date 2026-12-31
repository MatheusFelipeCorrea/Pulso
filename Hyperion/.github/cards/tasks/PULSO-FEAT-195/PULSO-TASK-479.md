---
card_id: "PULSO-TASK-479"
title: "Tela: Recursos da fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-195"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Recursos da fase 2

> **Contexto:** Feature PULSO-FEAT-195 · Épico PULSO-EPIC-018 · site

## 🎨 Protótipo

- Imposto de Renda: `telas/RlIr.dc.html`
- Exportar: `telas/RlExp.dc.html`
- Imposto de Renda (celular): `telas/CelRlIr.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/ReportsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/reports/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/reportService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- O checklist do IR avisa que é uma ajuda, não a declaração
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Relatórios dos módulos novos (RF-462)
- [ ] Resumo para o Imposto de Renda (RF-463)
- [ ] Filtros salvos (RF-464)
- [ ] Partes do PDF (RF-470)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-478 — API: Recursos da fase 2
- PULSO-TASK-329 — Relatórios no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
