---
card_id: "PULSO-TASK-477"
title: "Tela: Entender o relatório"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-194"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Entender o relatório

> **Contexto:** Feature PULSO-FEAT-194 · Épico PULSO-EPIC-018 · site

## 🎨 Protótipo

- Clicou no gráfico, viu os gastos: `telas/RlLista.dc.html`
- Os gastos de um gráfico (celular): `telas/CelRlLista.dc.html`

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

- [ ] Frase de resumo montada com os números do sistema (RF-465)
- [ ] Clique no gráfico abre os lançamentos (RF-466)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-476 — API: Entender o relatório
- PULSO-TASK-329 — Relatórios no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
