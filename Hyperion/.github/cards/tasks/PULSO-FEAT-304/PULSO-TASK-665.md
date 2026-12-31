---
card_id: "PULSO-TASK-665"
title: "Tela: Imposto de Renda e me explica do zero"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-304"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Imposto de Renda e me explica do zero

> **Contexto:** Feature PULSO-FEAT-304 · Épico PULSO-EPIC-033 · site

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

- Seis telinhas curtas explicam cada tipo, sem indicar produto
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O sistema deve montar a lista de bens para o Imposto de Renda, avisando que é uma ajuda (RF-941)
- [ ] O sistema deve explicar os tipos de investimento em linguagem simples, sem recomendar (RF-942)
- [ ] O sistema deve comemorar marcos de valor guardado (RF-943)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-664 — API: Imposto de Renda e me explica do zero
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
