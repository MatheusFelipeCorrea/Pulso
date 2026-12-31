---
card_id: "PULSO-TASK-601"
title: "Tela: Quem leva o quê e quem falta pagar"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-272"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Quem leva o quê e quem falta pagar

> **Contexto:** Feature PULSO-FEAT-272 · Épico PULSO-EPIC-008 · site

## 🎨 Protótipo

- Viagem, planejando: `telas/GpVia.dc.html`
- Dinheiro, com o que espera você: `telas/GpDin.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/GroupsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/pages/GroupDetailPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/groups/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/grupoService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- A cobrança do grupo usa a mesma mensagem pronta da Divisão
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O grupo deve ter uma lista de quem leva o quê (RF-833)
- [ ] O grupo deve mostrar quem ainda falta pagar, com lembrete privado (RF-834)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-600 — API: Quem leva o quê e quem falta pagar
- PULSO-TASK-336 — Grupos e página do grupo no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
