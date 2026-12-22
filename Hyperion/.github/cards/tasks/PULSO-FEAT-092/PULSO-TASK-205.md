---
card_id: "PULSO-TASK-205"
title: "Disparar o alerta de orçamento após a transação e alinhar a tela (PRD-09)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-092"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Frontend"
  - "Notificações"
---

# [TASK] Disparar o alerta de orçamento após a transação e alinhar a tela (PRD-09)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-092 · Achado **PRD-09** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O alerta só sai no job ou no sync (a cada 20 min); a barra fica amarela em 70% e o alerta é em 80%; sem renda, o modal diz "Ótimo!".

## ✅ Critérios de Aceite

- Criar/editar despesa verifica o limite da categoria e notifica
- Barra segue a faixa de 80%
- Sem renda, o modal mostra aviso neutro

## 📎 Specs relacionadas

- PULSO-FEAT-048: `Hyperion/.github/plans/specs/PULSO-EPIC-009/PULSO-FEAT-048-alertas-80-100-e-jobs/`
- PULSO-FEAT-049: `Hyperion/.github/plans/specs/PULSO-EPIC-009/PULSO-FEAT-049-frontend-budgetpage-e-resumo/`
- PULSO-FEAT-050: `Hyperion/.github/plans/specs/PULSO-EPIC-009/PULSO-FEAT-050-frontend-edicao-de-limites-e-estilos/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-205

## 📋 Resumo

### ✅ Entregue
- `Codigo/Pulso/api/src/services/transactionService.js`: `criarTransacao` e `editarTransacao` chamam `budgetService.verificarLimitesUsuarioENotificar` quando a transação é despesa com categoria no mês atual; erro na verificação só vai para o log (RN-058, a transação nunca é bloqueada). A deduplicação existente evita alertas repetidos; job e sync continuam iguais.
- `Codigo/Pulso/web/src/utils/budgetUtils.js`: `barToneFromPercentual` amarelo a partir de 80% (antes 70%, regra antiga comentada).
- `Codigo/Pulso/web/src/components/features/budget/BudgetEditModal.jsx`: sem renda configurada mostra o aviso neutro "Configure sua renda mensal para comparar o orçamento com ela." em vez de "Ótimo!".
- Testes: `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` (criar/editar despesa do mês verifica; falha não impede; receita e outro mês não verificam), `Codigo/Pulso/web/tests/unit/utils/budgetUtils.test.js` (fronteira 79,9/80) e `Codigo/Pulso/web/tests/unit/components/budgetEditModal.test.jsx` (aviso de renda).
- Specs PULSO-FEAT-048, 049 e 050 atualizadas.
- Decisão: a verificação roda para o usuário inteiro no mês (mesma função do job), não só para a categoria da transação; despesas de outros meses não disparam alerta, como no job.
