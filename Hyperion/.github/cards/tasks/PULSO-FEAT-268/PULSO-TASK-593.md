---
card_id: "PULSO-TASK-593"
title: "Tela: Resumo do dia e simulação rápida"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-268"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Resumo do dia e simulação rápida

> **Contexto:** Feature PULSO-FEAT-268 · Épico PULSO-EPIC-002 · site

## 🎨 Protótipo

- Dashboard: `telas/Carteira.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/DashboardPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/dashboard/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/dashboardService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- O Pulsinho dá bom-dia com o que vence hoje e quanto dá para gastar; some depois de lido
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O painel deve mostrar um resumo do dia, com o que vence, quanto dá para gastar e o que mudou (RF-820)
- [ ] O usuário deve poder receber o resumo do dia por notificação, desligado por padrão (RF-821)
- [ ] O painel deve simular "e se hoje eu gastar", mostrando o efeito no saldo até o salário, sem gravar nada (RF-822)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-592 — API: Resumo do dia e simulação rápida
- PULSO-TASK-323 — Início no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
