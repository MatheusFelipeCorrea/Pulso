---
card_id: "PULSO-TASK-234"
title: "Digitar as pretensões da viagem do grupo na moeda local (PRD-11)"
status: "Backlog"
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

### ⏳ Pendente
- **Bloqueada por schema.** A viagem do grupo já tem moeda de destino (`ViagemGrupo.moeda`, definida ao vincular/editar a viagem em `grupoService`), mas a pretensão do grupo (`DespesaViagemGrupo`) **não tem** a coluna `moedaValor` — a PULSO-TASK-215 só a criou em `DespesaViagem`. Sem a coluna, o Prisma rejeita o campo na gravação e não há como distinguir pretensões em BRL das digitadas na moeda local sem mudar a semântica dos dados já gravados.
- **Schema necessário (a fazer centralmente):** `DespesaViagemGrupo.moedaValor String @default("BRL") @map("moeda_valor") @db.VarChar(3)` e migration idempotente `ALTER TABLE "despesas_viagem_grupo" ADD COLUMN IF NOT EXISTS "moeda_valor" VARCHAR(3) NOT NULL DEFAULT 'BRL';` (registros existentes ficam `'BRL'`).
- **Plano após o schema:**
  - API: `grupoRepository.criarDespesaViagem` aceitar `moedaValor`; `criarDespesaViagemGrupo` gravar `moedaValor` = `viagem.moeda`; `editarDespesaViagemGrupo` trocar para a moeda da viagem só quando o valor mudar (mesma regra da TASK-215); `grupoMapper.mapViagemGrupo` usar `converterDespesa`/`calcTotaisViagem` do `viagemMapper` para expor `moedaValor`, `valorBrl`, `valorMoeda`, `totalGrupoMoeda`, totais por membro e `cotacaoIndisponivel`, mantendo `totalGrupo` em BRL; cotação via `awesomeApiProvider` com timeout e falha virando `{}` (só consultada quando houver pretensão em moeda estrangeira).
  - Web: `GroupDetailPage` passar `valueCurrency={viagem.moeda}`/`rateBid` ao `TripExpenseFormModal`; `GroupDetailTripCard`/`groupDetailUtils` (colunas, totais e saldos RF-095) usarem `getExpenseValueBrl`/`formatTripMoney`, com valor local + "≈ R$".
  - Testes: `api/tests/unit/services/grupoService.test.js`, novo `api/tests/unit/utils/grupoMapper.test.js`, `web/tests/unit/utils/groupDetailUtils.test.js` e `web/tests/unit/components/groupTripEdit.test.jsx`.
