---
card_id: "PULSO-TASK-655"
title: "Tela: Jardim: cadastrar e acompanhar"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-299"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Jardim: cadastrar e acompanhar

> **Contexto:** Feature PULSO-FEAT-299 · Épico PULSO-EPIC-033 · site

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Investimentos (ligar em Configurações, "O que você usa")
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/InvestmentsPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/investment/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/investmentService.js` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/config/appRoutes.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/config/sidebarNavigation.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- A planta cresce com o rendimento, tem sede sem aporte e floresce com um ano
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O usuário deve poder cadastrar CDB, LCI e LCA, Tesouro, ação, fundo imobiliário e outros (RF-917)
- [ ] O sistema deve mostrar quanto vale, quanto rendeu e quanto cai na conta depois do imposto (RF-918)
- [ ] O usuário deve poder registrar aporte e retirada, que mexem no saldo sem contar como gasto (RF-919)
- [ ] Metas e poupança devem aparecer no jardim, sem somar duas vezes (RF-920)
- [ ] O usuário deve poder marcar um valor para regar todo mês, a confirmar (RF-921)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-654 — API: Jardim: cadastrar e acompanhar
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
