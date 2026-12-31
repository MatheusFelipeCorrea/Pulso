---
card_id: "PULSO-TASK-507"
title: "Tela: Grupos fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-210"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Grupos fase 2

> **Contexto:** Feature PULSO-FEAT-210 · Épico PULSO-EPIC-008 · site

## 🎨 Protótipo

- Resumo pra mandar: `telas/GpRz.dc.html`
- Viagem, planejando: `telas/GpVia.dc.html`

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

- [ ] Enquetes (RF-544)
- [ ] Tarefas (RF-545)
- [ ] Chave Pix (RF-546)
- [ ] Roteiro (RF-547)
- [ ] Sobra da meta (RF-548)
- [ ] Pessoas sem conta (RF-549)
- [ ] Resumo para compartilhar (RF-550)
- [ ] Modelos (RF-551)
- [ ] Moeda estrangeira (RF-552)
- [ ] Álbum (RF-553)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-506 — API: Grupos fase 2
- PULSO-TASK-336 — Grupos e página do grupo no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
