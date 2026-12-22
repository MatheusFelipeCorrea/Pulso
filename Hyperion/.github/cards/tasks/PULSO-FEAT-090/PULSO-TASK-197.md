---
card_id: "PULSO-TASK-197"
title: "Permitir desfazer pagamento pela UI (RF-118) (PRD-04)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-090"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Frontend"
  - "UX / UI"
---

# [TASK] Permitir desfazer pagamento pela UI (RF-118) (PRD-04)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-090 · Achado **PRD-04** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O modal de detalhes é somente leitura e `desmarcarParticipantePago` nunca é chamado.

## ✅ Critérios de Aceite

- Usuário desfaz o pagamento de um participante pela tela
- Confirmação antes de desfazer

## 📎 Specs relacionadas

- PULSO-FEAT-062: `Hyperion/.github/plans/specs/PULSO-EPIC-011/PULSO-FEAT-062-frontend-pagina-e-componentes/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-197

## 📋 Resumo

### ✅ Entregue
- `ExpenseSplitDetailsModal` ganha a prop opcional `onDesfazerPagamento` e mostra "Desfazer pagamento" para cada participante `PAGO` que não pagou a conta.
- Novo `UndoExpenseSplitPaymentModal` (confirmação; avisa que a divisão quitada volta a ficar em aberto).
- `ExpenseSplitPage` confirma e chama `expenseSplitService.desmarcarParticipantePago`, atualiza o modal com a divisão retornada e recarrega resumo/ativas/histórico.
- Testes: `web/tests/unit/pages/expenseSplitUndoPayment.test.jsx` (4 testes: visibilidade do botão, modal somente leitura sem callback, confirmação chama a API, cancelar não chama).
- Spec FEAT-062 (Scenario 8, `tasks.md`, `story.md`) atualizada.
