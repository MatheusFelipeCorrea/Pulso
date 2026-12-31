---
card_id: "PULSO-TASK-400"
title: "Tela: Olhando para a frente"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-155"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Olhando para a frente

> **Contexto:** Feature PULSO-FEAT-155 · Épico PULSO-EPIC-002 · site

## 🎨 Protótipo

- Dashboard: `telas/Carteira.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/DashboardPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/dashboard/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/dashboardService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- O bloco "Até o salário" mostra quanto dá por dia
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Quanto posso gastar por dia até o fim do mês (RF-319)
- [ ] Vencimentos dos próximos 7 dias com "marcar como pago" (RF-320)
- [ ] Previsão de saldo no fim do mês (RF-321)
- [ ] Comparação do ritmo de gastos com o mês anterior na mesma data (RF-322)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-399 — API: Olhando para a frente
- PULSO-TASK-323 — Início no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
