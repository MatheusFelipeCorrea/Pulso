---
card_id: "PULSO-TASK-627"
title: "Tela: Preços: o que subiu e onde é mais barato"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-285"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Preços: o que subiu e onde é mais barato

> **Contexto:** Feature PULSO-FEAT-285 · Épico PULSO-EPIC-030 · site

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

- Selos das lojas e setas do que subiu
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O sistema deve mostrar os itens que ficaram mais caros (RF-868)
- [ ] O sistema deve comparar o total da lista entre as lojas em que o usuário já comprou (RF-869)
- [ ] O usuário deve poder guardar "o de sempre" e colocar tudo na lista de uma vez (RF-870)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-626 — API: Preços: o que subiu e onde é mais barato
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
