---
card_id: "PULSO-TASK-234"
title: "Digitar as pretensões da viagem do grupo na moeda local (PRD-11)"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-095"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [TASK] Digitar as pretensões da viagem do grupo na moeda local (PRD-11)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-095 · Continuação do achado **PRD-11** (PULSO-TASK-215), que tratou só a viagem individual.

## 🐞 Problema

A PULSO-TASK-215 aplicou a decisão do dono (RN-070/RF-040) às viagens individuais: a pretensão é digitada na moeda local da viagem, gravada com `DespesaViagem.moedaValor` e exibida na moeda local com a conversão em R$. A viagem do grupo ficou de fora: `DespesaViagemGrupo` não tem moeda do valor, a API (`grupoService`/`grupoMapper`) soma `valorEstimado` como BRL e o web (detalhe do grupo) digita e exibe tudo em R$, embora `ViagemGrupo.moeda` exista.

## ✅ Critérios de Aceite

- Ao criar/editar pretensão da viagem do grupo, o valor é digitado na moeda da viagem do grupo (`ViagemGrupo.moeda`) e gravado com `moedaValor` = essa moeda
- A exibição (colunas por membro, totais e divisão RF-095) mostra o valor na moeda local com a conversão em R$
- Pretensões existentes (`moedaValor` = `'BRL'`) continuam exibidas como antes
- Falha na cotação não quebra a tela do grupo (mesmo comportamento resiliente da PULSO-TASK-214)
- Reaproveita os helpers da PULSO-TASK-215 (`viagemMapper.converterDespesa`/`calcTotaisViagem`, `tripDetailUtils`, `TripExpenseFormModal` com `valueCurrency`/`rateBid`)

## 📎 Specs relacionadas

- PULSO-FEAT-041: `Hyperion/.github/plans/specs/PULSO-EPIC-008/PULSO-FEAT-041-viagem-compartilhada-e-divisao-rf-095/`
- PULSO-FEAT-044: `Hyperion/.github/plans/specs/PULSO-EPIC-008/PULSO-FEAT-044-frontend-grupos-lista-e-detalhe/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário (Jest na API, Vitest no web)
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit referenciando PULSO-TASK-234

## 📋 Resumo

### ✅ Entregue
- **Schema/migration** (commit separado, feito centralmente): `DespesaViagemGrupo.moedaValor` (`moeda_valor VARCHAR(3) NOT NULL DEFAULT 'BRL'`), migration idempotente `20260805160000_pretensao_grupo_moeda_valor`; registros existentes ficam `'BRL'`.
- **API:** `grupoService.criarDespesaViagemGrupo` grava `moedaValor` = moeda da viagem do grupo; `editarDespesaViagemGrupo` só troca para a moeda da viagem quando o valor muda (mesma regra da PULSO-TASK-215). `grupoRepository.criarDespesaViagem` aceita `moedaValor` (sem ele vale o default do banco). `grupoMapper.mapViagemGrupo` usa `converterDespesa`/`calcTotaisViagem` do `viagemMapper`: cada pretensão traz `moedaValor`, `valorBrl` e `valorMoeda`; a viagem traz `totalGrupo` (BRL, como antes), `totalGrupoMoeda` e `cotacaoIndisponivel`; cada membro traz `total` (BRL) e `totalMoeda`. O detalhe do grupo consulta a cotação (reaproveitando `codigosCotacaoViagem`/`obterCotacoesConversao` do `viagemService`, timeout de 4 s) só quando há pretensões e moeda estrangeira; falha vira `cotacaoIndisponivel` sem derrubar a resposta.
- **Web:** `GroupDetailPage` passa ao `TripExpenseFormModal` `valueCurrency` (moeda da viagem do grupo), a cotação (buscada com `moedaService.listarCotacoes`; falha vira `null`) e o total na moeda local para o preview. `GroupDetailTripCard` mostra cada pretensão e o "TOTAL DO GRUPO" na moeda local com "≈ R$" (`formatExpenseValues`, movido do `TripDetailExpensesSection` para `tripDetailUtils`, e `formatGroupTripTotal`/`getGroupTripTotalInCurrency` em `groupDetailUtils`). Os saldos do RF-095 seguem em R$ e aparecem como "—" quando a cotação está indisponível. Viagem em BRL e respostas sem os campos novos continuam exibidas em R$ como antes.
- **Testes:** novos `api/tests/unit/services/grupoService.pretensoesMoeda.test.js`, `api/tests/unit/utils/grupoMapper.test.js` e `web/tests/unit/components/groupTripCurrency.test.jsx`; casos novos em `web/tests/unit/utils/groupDetailUtils.test.js`.
- **Specs:** PULSO-FEAT-041 (Scenario 1b, divergência e correção registradas) e PULSO-FEAT-044 (Scenario 10 e correção registrada).
