---
card_id: "PULSO-TASK-617"
title: "Tela: Férias, 13º e salário ano a ano"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-280"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Férias, 13º e salário ano a ano

> **Contexto:** Feature PULSO-FEAT-280 · Épico PULSO-EPIC-029 · site

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Trabalho
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/WorkPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/work/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/workService.js` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/config/appRoutes.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/config/sidebarNavigation.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- As férias são uma praia; a pessoa escolhe dias e mês e vê quanto cai
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O sistema deve estimar quanto o usuário recebe de férias, inclusive vendendo dias (RF-854)
- [ ] O sistema deve estimar as duas parcelas do 13º e perguntar para onde vai o dinheiro (RF-855)
- [ ] O sistema deve guardar o histórico do salário e comparar com a inflação (RF-856)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-616 — API: Férias, 13º e salário ano a ano
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
