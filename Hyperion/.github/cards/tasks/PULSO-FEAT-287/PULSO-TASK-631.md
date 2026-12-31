---
card_id: "PULSO-TASK-631"
title: "Tela: Lista da casa e uso sem internet"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-287"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Lista da casa e uso sem internet

> **Contexto:** Feature PULSO-FEAT-287 · Épico PULSO-EPIC-030 · site

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Mercado
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/GroceriesPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/groceries/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/groceriesService.js` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/config/appRoutes.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/config/sidebarNavigation.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Itens marcados por outra pessoa aparecem na hora
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] A lista deve poder ser compartilhada com a casa, em tempo real (RF-872)
- [ ] A lista deve funcionar sem internet no celular e sincronizar depois (RF-873)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-630 — API: Lista da casa e uso sem internet
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
