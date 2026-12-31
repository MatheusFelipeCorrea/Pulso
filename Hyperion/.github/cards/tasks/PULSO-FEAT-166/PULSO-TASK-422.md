---
card_id: "PULSO-TASK-422"
title: "Tela: Ajustes e regras da meta"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-166"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Ajustes e regras da meta

> **Contexto:** Feature PULSO-FEAT-166 · Épico PULSO-EPIC-004 · site

## 🎨 Protótipo

- Metas: `telas/Metas.dc.html`
- Nova meta: `telas/NovaMeta.dc.html`
- Meta completa: `telas/MetaCompleta.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/GoalsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/goals/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/metaService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Reserva de emergência calculada só com meses que têm histórico (RF-354)
- [ ] Prioridade escolhida no formulário (RF-356)
- [ ] Aporte acima do alvo aceito (RF-367)
- [ ] Meta sem prazo, sem cobrança de atraso (RF-368)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-421 — API: Ajustes e regras da meta
- PULSO-TASK-331 — Metas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
