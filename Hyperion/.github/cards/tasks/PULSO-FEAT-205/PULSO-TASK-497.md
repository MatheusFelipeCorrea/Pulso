---
card_id: "PULSO-TASK-497"
title: "Tela: Ajustes de metas, aportes e pretensões"
status: "Backlog"
type: "Task"
priority: "Highest"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-205"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Ajustes de metas, aportes e pretensões

> **Contexto:** Feature PULSO-FEAT-205 · Épico PULSO-EPIC-008 · site

## 🎨 Protótipo

- Meta, e onde o dinheiro fica: `telas/GpMt.dc.html`
- Corrigir o que você colocou: `telas/GpAd.dc.html`
- O valor de outra pessoa: `telas/GpAdO.dc.html`
- Excluir meta com dinheiro: `telas/GpXm.dc.html`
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

- [ ] Editar e excluir metas (RF-520)
- [ ] Editar e excluir aportes (RF-521)
- [ ] Pretensões de quem sai (RF-522)
- [ ] Datas no passado (RF-527)
- [ ] Apagar mensagem (RF-528)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-496 — API: Ajustes de metas, aportes e pretensões
- PULSO-TASK-336 — Grupos e página do grupo no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
