---
card_id: "PULSO-TASK-637"
title: "Tela: Tudo que é seu"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-290"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Tudo que é seu

> **Contexto:** Feature PULSO-FEAT-290 · Épico PULSO-EPIC-031 · site

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Fechar o mês (no Início), E se? e Lixeira (em Configurações)
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/NetWorthPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/net-worth/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/netWorthService.js` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/config/appRoutes.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/config/sidebarNavigation.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Abre a partir do Início e de Relatórios
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O sistema deve mostrar o que o usuário tem e o que deve, com o total (RF-880)
- [ ] O usuário deve poder incluir bens com valor informado (RF-881)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-636 — API: Tudo que é seu
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
