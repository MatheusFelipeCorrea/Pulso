---
card_id: "PULSO-TASK-231"
title: "Aplicar a validação de query string no Express 5 (BUG-26)"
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
  - "Backend"
---

# [TASK] Aplicar a validação de query string no Express 5 (BUG-26)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-099 · Achado **BUG-26** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md` (descoberto durante a PULSO-TASK-210).

## 🐞 Problema

No Express 5 (5.2.1) `req.query` é um getter do protótipo, sem setter. O `validateMiddleware` fazia `req.query = result.data.query` e a atribuição era ignorada em silêncio: toda rota com query validada recebia as strings cruas (`quitada`/`lida`/`excluirFuturas` como `'false'` texto, `pagina`/`limite` como string, defaults do Zod não aplicados, `codigos` sem virar lista). O caso mais grave: `DELETE /api/transacoes/:id?excluirFuturas=false` ("Excluir só esta") chegava ao service como a string `'false'` (verdadeira em JS) e apagava a série inteira da mãe recorrente.

## ✅ Critérios de Aceite

- O handler recebe o `req.query` convertido pelo schema (números, booleanos, listas e defaults)
- Controllers e services continuam funcionando com os tipos convertidos e com strings
- O contorno da PULSO-TASK-210 em dívidas continua funcionando
- Teste com app Express real cobrindo a conversão

## 📎 Specs relacionadas

- PULSO-FEAT-015: `Hyperion/.github/plans/specs/PULSO-EPIC-003/PULSO-FEAT-015-recorrencia-e-geracao-automatica/`
- PULSO-FEAT-064: `Hyperion/.github/plans/specs/PULSO-EPIC-012/PULSO-FEAT-064-backend-api-core-de-dividas/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-231

## 📋 Resumo

### ✅ Entregue
- `validateMiddleware`: o `req.query` validado é gravado com `Object.defineProperty` (propriedade própria do `req`, que sobrepõe o getter do Express 5); a atribuição antiga ficou comentada.
- `transactionController.excluirTransacao`: aceita `excluirFuturas` boolean ou string (`true`/`'true'`); antes a string `'false'` apagava a série.
- `debtController` (PULSO-TASK-210): reparse mantido como salvaguarda e comentado como redundante; com a query já convertida ele a repassa como veio.
- Auditoria das demais rotas no relatório (seção BUG-26): os services já aceitavam número/boolean/lista.
- Testes: `tests/unit/middlewares/validateMiddleware.test.js` (app Express real + supertest: números, defaults, booleanos, lista e `400`), `tests/unit/controllers/transactionController.test.js` (novo), `tests/unit/controllers/debtController.test.js` (query já convertida).
