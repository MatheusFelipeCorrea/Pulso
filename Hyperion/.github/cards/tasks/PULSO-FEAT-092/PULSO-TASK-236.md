---
card_id: "PULSO-TASK-236"
title: "Gravar em transação: copiar orçamentos para outro mês e excluir aporte de meta"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-092"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
---

# [TASK] Gravar em transação: copiar orçamentos para outro mês e excluir aporte de meta

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-092 · Mesma família dos achados **BUG-15a**/**BUG-15b** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md` (PULSO-TASK-199 e PULSO-TASK-204). A parte de metas pertence ao domínio da PULSO-FEAT-091, mas fica nesta task única.

## 🐞 Problema

1. `budgetRepository.copiarParaMes` (usado por `POST /api/orcamentos/copiar`) grava um upsert por categoria sem transação: uma falha no meio deixa o mês de destino copiado pela metade e, como o destino deixa de estar vazio, a nova tentativa cai no `409`.
2. `metaService.excluirAporte` exclui o aporte e depois atualiza `valorAtual`/status da meta em escritas separadas: uma falha entre elas deixa o `valorAtual` desalinhado dos aportes. Não há exclusão de aporte de meta de grupo (grupos não expõem esse fluxo).

## ✅ Critérios de Aceite

- Os upserts de `copiarParaMes` rodam em um único `prisma.$transaction`
- Exclusão do aporte e atualização da meta rodam na mesma transação
- Um erro no meio propaga e nenhuma escrita é feita fora da transação
- Regras de cálculo (rollover, subtração do aporte, reabertura de meta concluída) não mudam

## 📎 Specs relacionadas

- PULSO-FEAT-046: `Hyperion/.github/plans/specs/PULSO-EPIC-009/PULSO-FEAT-046-backend-api-de-orcamentos/`
- PULSO-FEAT-020: `Hyperion/.github/plans/specs/PULSO-EPIC-004/PULSO-FEAT-020-aportes-e-ciclo-de-vida-da-meta/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit referenciando PULSO-TASK-236

## 📋 Resumo

### ✅ Entregue
- `budgetRepository.copiarParaMes`: leituras da origem continuam fora; os upserts do destino rodam em `prisma.$transaction(async (tx) => ...)` com o `tx` repassado ao `upsert` (padrão da PULSO-TASK-204). Loop antigo comentado.
- `metaRepository`: `excluirAporte(aporteId, db = prisma)` aceita o cliente da transação; novo `emTransacao(fn)` (`prisma.$transaction` interativo).
- `metaService.excluirAporte`: exclusão do aporte e `metaRepository.atualizar(..., tx)` dentro de `emTransacao`; cálculo do novo `valorAtual` e do status inalterado. Chamadas antigas comentadas.
- Testes: `tests/unit/repositories/budgetRepository.test.js` (cópia na transação e falha no 2º upsert propagada sem escrita fora do `tx`), `tests/unit/repositories/metaRepository.test.js` (`emTransacao` + `excluirAporte`/`atualizar` com o `tx`, erro propagado), `tests/unit/services/metaService.test.js` (escritas com o `tx`, falha no update propaga, falha no delete não atualiza a meta).
- Specs: PULSO-FEAT-046 (Scenario 10b) e PULSO-FEAT-020 (Scenario 6c).
