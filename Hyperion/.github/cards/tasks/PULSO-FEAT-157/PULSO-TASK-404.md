---
card_id: "PULSO-TASK-404"
title: "Tela: Personalização e evolução"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-157"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Personalização e evolução

> **Contexto:** Feature PULSO-FEAT-157 · Épico PULSO-EPIC-002 · site

## 🎨 Protótipo

- Dashboard: `telas/Carteira.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/DashboardPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/dashboard/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/dashboardService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Botão "Arrumar o Início" e "Mostrar o resto" para o que fica recolhido
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Esconder e reordenar blocos (RF-326)
- [ ] Evolução da saúde financeira e do saldo (RF-327)
- [ ] Destaques do mês (RF-328)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-403 — API: Personalização e evolução
- PULSO-TASK-323 — Início no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
