---
card_id: "PULSO-TASK-215"
title: "Corrigir o sentido da conversão das pretensões (RN-070/RF-040) (PRD-11)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-095"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [TASK] Corrigir o sentido da conversão das pretensões (RN-070/RF-040) (PRD-11)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-095 · Achado **PRD-11** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

As pretensões são digitadas em BRL e convertidas para a moeda local; o requisito descreve o contrário.

## ✅ Critérios de Aceite

- Comportamento alinhado ao RF-040, ou o requisito é revisado e documentado

## 📎 Specs relacionadas

- PULSO-FEAT-025: `Hyperion/.github/plans/specs/PULSO-EPIC-005/PULSO-FEAT-025-pretensoes-e-observacoes-de-viagem/`
- PULSO-FEAT-028: `Hyperion/.github/plans/specs/PULSO-EPIC-005/PULSO-FEAT-028-frontend-detalhe-da-viagem/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-215

## 📋 Resumo

### ✅ Entregue
- **Decisão do dono:** o valor da pretensão é digitado na moeda local (moeda da viagem) e convertido para BRL na exibição e nos totais (RN-070/RF-040 alinhados em `RegrasDeNegocio.md` e `Requisitos/Readme.md`).
- **Schema/migration:** `DespesaViagem.moedaValor` (`moeda_valor VARCHAR(3) NOT NULL DEFAULT 'BRL'`), migration idempotente `20260805140000_pretensao_moeda_valor`; registros existentes ficam `'BRL'` (continuam significando reais). Validada em Postgres local de testes (`migrate deploy` + `migrate diff` sem diferenças).
- **API:** `viagemService.criarDespesa` grava `moedaValor` = moeda da viagem; `editarDespesa` só troca para a moeda da viagem quando o valor muda (reenviar o mesmo valor mantém a moeda do registro). `viagemMapper` converte cada pretensão conforme `moedaValor` (BRL→local nos antigos, local→BRL nos novos) e devolve `valorBrl`, `valorMoeda`, `totalBrl`, `totalMoeda` e `cotacaoIndisponivel`; a cotação vem do `awesomeApiProvider` com timeout de 4 s e falha não derruba a resposta (BUG-19). A listagem só consulta cotação quando há pretensões em moeda estrangeira.
- **Web:** `TripExpenseFormModal` (prop `valueCurrency`) rotula/formata o valor na moeda da viagem com "≈ R$" quando há cotação; edição de pretensão legada sem mexer no valor não o reenvia. Tabela, barra lateral, breakdown e `TripCard` usam os valores convertidos da API (`resolveTripTotals` mantém o cálculo antigo se a API não enviar os campos novos).
- **Viagem de grupo:** não alterada — o fluxo de grupo digita e exibe em BRL, sem conversão para moeda local; o modal segue em BRL ali.
- **Testes:** `api/tests/unit/services/viagemService.test.js`, `api/tests/unit/utils/viagemMapper.test.js`, `web/tests/unit/components/tripExpenseFormModal.test.jsx`, `web/tests/unit/utils/tripDetailUtils.test.js` e novo caso em `web/tests/unit/pages/tripsPage.test.jsx`.
- **Specs:** PULSO-FEAT-025 (Scenario 1b) e PULSO-FEAT-028 (Scenario 1c) atualizadas.
