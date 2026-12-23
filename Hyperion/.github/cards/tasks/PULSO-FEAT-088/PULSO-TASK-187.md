---
card_id: "PULSO-TASK-187"
title: "Corrigir a edição de transação (recorrência e tags) (BUG-07)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-088"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Frontend"
---

# [TASK] Corrigir a edição de transação (recorrência e tags) (BUG-07)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-088 · Achado **BUG-07** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O `PATCH` descarta `recorrente`/`regraRecorrencia` (a tela mostra o checkbox) e grava os campos antes de validar as tags, deixando atualização parcial em `404`.

## ✅ Critérios de Aceite

- Edição valida tudo antes de gravar e grava em transação
- Recorrência pode ser editada, ou o checkbox não aparece na edição
- Testes cobrem tag inexistente

## 📎 Specs relacionadas

- PULSO-FEAT-012: `Hyperion/.github/plans/specs/PULSO-EPIC-003/PULSO-FEAT-012-backend-api-de-transacoes/`
- PULSO-FEAT-016: `Hyperion/.github/plans/specs/PULSO-EPIC-003/PULSO-FEAT-016-frontend-pagina-de-transacoes/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-187

## 📋 Resumo

### ✅ Entregue
- `api/src/services/transactionService.js` (`editarTransacao`): as tags são validadas antes de qualquer escrita; com `tags` no corpo, campos e tags são gravados juntos via novo `transactionRepository.atualizarComTags` (`prisma.$transaction`); sem `tags`, segue o `atualizar` simples. Fluxo antigo mantido comentado.
- Recorrência: escolhida a opção que não altera dados gravados — o `PATCH` continua sem editar `recorrente`/`regraRecorrencia`, e o `TransactionFormModal` não mostra mais o checkbox "Repetir automaticamente" na edição (mostra aviso quando a transação é de uma série) nem envia esses campos.
- Testes: api `transactionService.test.js` › "não grava nada ao editar com tag inexistente (BUG-07)", "edita sem tags usando atualização simples e sem mexer nas tags" (e o teste de edição com tags ajustado para `atualizarComTags`); web `tests/unit/components/transactionFormModal.test.jsx` (3 casos).
- Specs: PULSO-FEAT-012 (Scenario 5/5b), PULSO-FEAT-016 (Scenario 5) e PULSO-FEAT-015 (divergência).
