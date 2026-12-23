# Tasks — Viagem compartilhada e divisão RF-095

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-086 | Backend — viagem grupo, pretensões e RF-095 | Models `ViagemGrupo` (único por grupo) e `DespesaViagemGrupo` (`adicionadoPorId`); CRUD de viagem (editar/desvincular só admin), pretensões só pelo autor, `atualizarModoDivisao`, média de passagem via `tripFlightPriceService` e capa via `attachCoverImage`. | API / Banco | `Codigo/Pulso/api/src/services/grupoService.js`, `Codigo/Pulso/api/src/repositories/grupoRepository.js`, `Codigo/Pulso/api/src/utils/grupoMapper.js`, `Codigo/Pulso/api/src/schemas/grupoSchemas.js`, `Codigo/Pulso/api/prisma/migrations/20260804140000_viagem_grupo_grupo_id_unique/migration.sql` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | — | ⚠️ lacuna |
| Scenario 1b | `Codigo/Pulso/api/tests/unit/services/grupoService.pretensoesMoeda.test.js`, `Codigo/Pulso/api/tests/unit/utils/grupoMapper.test.js`, `Codigo/Pulso/web/tests/unit/components/groupTripCurrency.test.jsx`, `Codigo/Pulso/web/tests/unit/utils/groupDetailUtils.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/grupoService.test.js`, `Codigo/Pulso/web/tests/unit/services/grupoService.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/web/tests/unit/utils/groupDetailUtils.test.js` | ✅ coberto |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | — | ⚠️ lacuna |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/services/grupoService.test.js` | ⚠️ parcial (só modo de divisão) |

## Divergências entre card e código
- ~~O card usa `DIVISAO_IGUAL`; o enum, o schema Zod e o front usam `IGUAL`.~~ ✅ Corrigido em PULSO-TASK-230.
- O card cita `calcularSaldosViagem` como regra do RF-095, mas ela existe só no web (`Codigo/Pulso/web/src/utils/groupDetailUtils.js`). A API não calcula saldos.
- ~~RN-114 diz que o admin gerencia a viagem, mas vincular viagem (`POST /viagem`) e trocar `modoDivisao` não exigem admin: qualquer membro pode fazer isso. Só editar e desvincular exigem admin.~~ ✅ Corrigido em PULSO-TASK-178.
- Embora a RN-117 seja atendida na API (as pretensões permanecem e entram no `totalGrupo`), o front (`mergeTripMemberColumns`) monta as colunas só com os membros atuais. Assim, as pretensões de quem saiu somem das colunas, mas continuam no total e no cálculo da parte igual.
- Desvincular a viagem apaga as pretensões em cascata.
- ~~As pretensões do grupo são digitadas, somadas e exibidas em BRL, embora a viagem tenha `moeda`; a viagem individual passou a usar a moeda local na PULSO-TASK-215 (PRD-11).~~ ✅ Corrigido em PULSO-TASK-234.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-178 (SEC-11) — Restringir ao admin a gestão de viagem, divisão e metas do grupo (RN-114) — ✅ corrigido: `POST /viagem` e `PATCH /modo-divisao` passam a exigir admin (403 para membro comum, 404 para não membro); no front o botão de vincular some e o seletor de divisão fica só leitura para membro comum.
- PULSO-TASK-234 (PRD-11) — Digitar as pretensões da viagem do grupo na moeda local — ✅ corrigido: `DespesaViagemGrupo.moedaValor` (default `'BRL'`) grava a moeda da viagem do grupo; a API converte cada pretensão (BRL↔local, mesma regra da PULSO-TASK-215) e expõe `valorBrl`/`valorMoeda`/`totalGrupoMoeda`/`totalMoeda`/`cotacaoIndisponivel` mantendo `totalGrupo` em BRL; o web digita e exibe na moeda local com "≈ R$" e não quebra sem cotação.
