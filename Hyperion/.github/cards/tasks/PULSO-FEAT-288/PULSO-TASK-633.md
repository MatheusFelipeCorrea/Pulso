---
card_id: "PULSO-TASK-633"
title: "Tela: Fechar o mês em cinco passos"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-288"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Fechar o mês em cinco passos

> **Contexto:** Feature PULSO-FEAT-288 · Épico PULSO-EPIC-031 · site

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Fechar o mês (no Início), E se? e Lixeira (em Configurações)
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/CloseMonthPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/month-closing/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/monthClosingService.js` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/config/appRoutes.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/config/sidebarNavigation.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Esperando você, confere os saldos, quem te deve, o que sobrou e arrumar o próximo mês
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O sistema deve guiar o fechamento do mês em passos: pendências, saldos, acertos, sobra e próximo mês (RF-874)
- [ ] O usuário deve poder parar o fechamento e continuar depois (RF-875)
- [ ] Ao fechar, o sistema deve mostrar um resumo do mês, com o que melhorou (RF-876)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-632 — API: Fechar o mês em cinco passos
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
