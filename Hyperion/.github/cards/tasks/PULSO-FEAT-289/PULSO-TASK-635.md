---
card_id: "PULSO-TASK-635"
title: "Tela: E se?"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-289"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: E se?

> **Contexto:** Feature PULSO-FEAT-289 · Épico PULSO-EPIC-031 · site

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Fechar o mês (no Início), E se? e Lixeira (em Configurações)
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/WhatIfPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/what-if/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/whatIfService.js` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/config/appRoutes.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/config/sidebarNavigation.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Aumento, mudança de casa, perda do emprego e cortes, com os cenários lado a lado
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O usuário deve poder simular mudanças de renda, moradia, emprego e gastos e ver o ano à frente (RF-877)
- [ ] A simulação não deve alterar nenhum dado financeiro (RF-878)
- [ ] O usuário deve poder guardar ideias e comparar duas delas (RF-879)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-634 — API: E se?
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
