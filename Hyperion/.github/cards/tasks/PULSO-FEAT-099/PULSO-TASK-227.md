---
card_id: "PULSO-TASK-227"
title: "Escrever os testes prometidos pelas features de QA (TST-02)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-099"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "QA / Testes"
---

# [TASK] Escrever os testes prometidos pelas features de QA (TST-02)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-099 · Achado **TST-02** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Features de QA marcadas Done sem os testes: homepage, grupos, compras e metas; `dashboardService` está excluído da cobertura.

## ✅ Critérios de Aceite

- Testes da homepage (`LandingPage`, redirect, header)
- Testes de grupos (metas, aportes, chat, membros)
- Testes de compras e metas prometidos
- `dashboardService` volta à cobertura

## 📎 Specs relacionadas

- PULSO-FEAT-006: `Hyperion/.github/plans/specs/PULSO-EPIC-002/PULSO-FEAT-006-backend-agregacao-get-dashboard/`
- PULSO-FEAT-022: `Hyperion/.github/plans/specs/PULSO-EPIC-004/PULSO-FEAT-022-qa-testes-de-metas/`
- PULSO-FEAT-039: `Hyperion/.github/plans/specs/PULSO-EPIC-007/PULSO-FEAT-039-qa-testes-da-homepage/`
- PULSO-FEAT-045: `Hyperion/.github/plans/specs/PULSO-EPIC-008/PULSO-FEAT-045-qa-testes-de-grupos/`
- PULSO-FEAT-057: `Hyperion/.github/plans/specs/PULSO-EPIC-010/PULSO-FEAT-057-qa-testes-de-planejamento-de-compra/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-227

## 📋 Resumo

### ✅ Entregue
- **Dashboard (PULSO-FEAT-006):** `Codigo/Pulso/api/tests/unit/services/dashboardService.test.js` passou a testar `obterDashboard` (contrato do payload, mês histórico e anterior, mês inválido, série diária, gastos por categoria, exclusão do ajuste de importação, VT do transporte e fallback, alertas de orçamento ≥ 80%, isolamento por usuário) e mais faixas da saúde financeira; `dashboardService.js` voltou à cobertura no `jest.config.js` (exclusão comentada).
- **Metas (PULSO-FEAT-022):** `metaBalanceUtils.test.js` cobre progresso (teto 100%), sugestão mensal (RN-067), tipo inferido e vencimento (RN-068); `metaService.test.js` cobre pausar/retomar/concluir, bloqueios de status e de valor alvo, recálculo do tipo, listagem paginada, exclusão e `404` para meta de outro usuário.
- **Homepage (PULSO-FEAT-039):** CTAs e seções em `landingContent.test.jsx`; navegação fora da homepage, CTA desabilitado no cadastro e toggle de tema em `publicHeader.test.jsx`; novo `tests/unit/pages/landingPage.redirect.test.jsx` para o `GuestRoute` em `/login` e `/register`.
- **Grupos (PULSO-FEAT-045):** novo `tests/unit/services/grupoService.fluxos.test.js` (criação, entrada por código, sair/remover/alterar papel, metas com limite de 5, aportes com aviso de conclusão, chat); novo `tests/unit/components/joinGroupModal.test.jsx`; `mesclarMensagensChat` em `groupDetailUtils.test.js`.
- **Compras (PULSO-FEAT-057):** `purchasePlanningService.test.js` cobre painel completo, criação, edição, exclusão, desvínculo, erros da compra e `404` para item de outro usuário.
- Nenhum código de produção alterado. Specs PULSO-FEAT-006, 022, 039, 045 e 057 atualizadas (evidências, cobertura e divergências).
- Lacunas que ficaram: `calcularResumo` de metas, rate limit de convites, pretensões de viagem do grupo e `purchaseItemImageService`.
