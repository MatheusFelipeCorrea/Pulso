---
card_id: "PULSO-TASK-194"
title: "Corrigir a edição da divisão de despesas (BUG-12)"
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
  - "Backend"
  - "Frontend"
---

# [TASK] Corrigir a edição da divisão de despesas (BUG-12)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-090 · Achado **BUG-12** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

A edição sempre reenvia participantes: falha com `400` se já houver pagamento, deixa o lembrete de cobrança órfão e apaga ícone e cor.

## ✅ Critérios de Aceite

- Participantes só são reenviados quando mudam
- Ícone, cor e categoria são preservados
- Lembrete ativo é atualizado ou removido junto
- Testes cobrem edição com pagamento

## 📎 Specs relacionadas

- PULSO-FEAT-058: `Hyperion/.github/plans/specs/PULSO-EPIC-011/PULSO-FEAT-058-backend-api-core-de-divisoes/`
- PULSO-FEAT-061: `Hyperion/.github/plans/specs/PULSO-EPIC-011/PULSO-FEAT-061-lembrete-de-cobranca-e-limpeza/`
- PULSO-FEAT-062: `Hyperion/.github/plans/specs/PULSO-EPIC-011/PULSO-FEAT-062-frontend-pagina-e-componentes/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-194

## 📋 Resumo

### ✅ Entregue
- Web `utils/expenseSplitUtils.js`: `divisaoEstruturaMudou` e `montarPayloadEdicaoDivisao` — na edição, `valorTotal`, `tipo`, `participantes`, `pagoPor` e `valorOrganizador` só são enviados quando algum deles mudou (nomes comparados sem diferenciar maiúsculas).
- Web `ExpenseSplitFormModal.jsx`: pré-seleciona a categoria pelo ícone/cor salvos; sem categoria escolhida não envia `icone`/`cor` (preserva os valores).
- API `expenseSplitService.editarDivisao`: ao recriar participantes, remove antes os lembretes de cobrança vinculados (mesmo cuidado de `excluirDivisao`), sem lembrete órfão.
- Testes: `web/tests/unit/utils/expenseSplitUtils.test.js` › "montarPayloadEdicaoDivisao (PULSO-TASK-194)"; `api/tests/unit/services/expenseSplitService.test.js` › edição só do título com pagamento registrado e remoção dos lembretes ao recriar participantes.
- Specs atualizadas: FEAT-058, FEAT-061 e FEAT-062.
