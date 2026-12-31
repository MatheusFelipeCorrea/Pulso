---
card_id: "PULSO-TASK-505"
title: "Tela: Organização do grupo"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-209"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Organização do grupo

> **Contexto:** Feature PULSO-FEAT-209 · Épico PULSO-EPIC-008 · site

## 🎨 Protótipo

- Grupos: `telas/Grupos.dc.html`
- Tudo o que rolou: `telas/GpHs.dc.html`
- Grupo arquivado: `telas/GpArq.dc.html`
- Sair do grupo: `telas/GpSr.dc.html`
- Sair do grupo (celular): `telas/CelGpS.dc.html`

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

- [ ] Tipos de grupo (RF-530)
- [ ] Histórico de atividades (RF-533)
- [ ] Arquivar (RF-534)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-504 — API: Organização do grupo
- PULSO-TASK-336 — Grupos e página do grupo no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
