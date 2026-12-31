---
card_id: "PULSO-TASK-428"
title: "Tela: Recursos da fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-169"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Recursos da fase 2

> **Contexto:** Feature PULSO-FEAT-169 · Épico PULSO-EPIC-004 · site

## 🎨 Protótipo

- Rendeu: `telas/MtRende.dc.html`
- Metas: `telas/Metas.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/GoalsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/goals/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/metaService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- O troco e o desafio aparecem na própria tela de Metas
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Rendimento do guardado (RF-369)
- [ ] Imagem de capa (RF-370)
- [ ] Arredondamento (RF-371)
- [ ] Desafios de economia (RF-372)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-427 — API: Recursos da fase 2
- PULSO-TASK-331 — Metas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
