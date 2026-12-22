---
card_id: "PULSO-TASK-186"
title: "Corrigir a exclusão de recorrência a partir da mãe (BUG-06)"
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
  - "Regra de Negócio"
---

# [TASK] Corrigir a exclusão de recorrência a partir da mãe (BUG-06)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-088 · Achado **BUG-06** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

"Esta e futuras" na mãe não apaga a mãe; "só esta" encerra a série sem aviso (filhas órfãs).

## ✅ Critérios de Aceite

- "Esta e futuras" na mãe apaga a mãe e as filhas futuras
- "Só esta" na mãe mantém a série (promove a próxima ocorrência ou avisa)
- Testes cobrem os dois casos

## 📎 Specs relacionadas

- PULSO-FEAT-015: `Hyperion/.github/plans/specs/PULSO-EPIC-003/PULSO-FEAT-015-recorrencia-e-geracao-automatica/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-186

## 📋 Resumo

### ✅ Entregue
- `api/src/services/transactionService.js` (`excluirTransacao`): na mãe, "esta e futuras" chama `excluirMaeEFilhasAPartirDe` (apaga filhas ≥ data da mãe e a mãe); "só esta" busca a filha mais antiga e a promove a mãe; sem filhas, exclui só a mãe (série encerra). Caminho de filha inalterado.
- `api/src/repositories/transactionRepository.js`: novos `excluirMaeEFilhasAPartirDe`, `buscarPrimeiraFilha` e `promoverFilhaAMae`, ambos os de escrita em `prisma.$transaction` (as filhas são reapontadas antes de apagar a mãe para não ficarem órfãs pelo `onDelete: SetNull`).
- Web: `confirmDeleteMessages.deleteRecurringTransactionMessage` ganhou variante para a mãe (avisa que "só esta" sem próxima ocorrência encerra a série e que "esta e futuras" apaga a série inteira); `DeleteTransactionModal` usa a variante; toast "Série recorrente excluída." no `TransactionsPage`.
- Testes: api `transactionService.test.js` (teste antigo que fixava o comportamento com bug foi reescrito + 3 novos casos); web `confirmDeleteMessages.test.js`.
- Observação: ao promover uma filha que caiu no último dia de um mês curto (ver BUG-08), a base da série passa a ser o dia dessa filha.
