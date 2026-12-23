# Tasks — Frontend — detalhe da viagem

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-057 | Frontend — TripDetailPage e sidebar | Rota `trips/:id` com fetch de viagem, catálogo, metas e cotação; barra lateral com totais BRL/moeda, cotação com horário e breakdown; card de meta; utilitários de breakdown, conversão e origem persistida. | Web | `Codigo/Pulso/web/src/pages/TripDetailPage.jsx`, `Codigo/Pulso/web/src/components/features/trips/detail/TripDetailSummarySidebar.jsx`, `Codigo/Pulso/web/src/components/features/trips/detail/TripDetailGoalCard.jsx`, `Codigo/Pulso/web/src/components/features/trips/detail/TripDetailCategoryBadge.jsx`, `Codigo/Pulso/web/src/utils/tripDetailUtils.js`, `Codigo/Pulso/web/src/utils/tripOriginStorage.js`, `Codigo/Pulso/web/src/App.jsx` |
| PULSO-TASK-058 | Frontend — pretensões, observações e transporte | Seção e modais de pretensões (com prévia do total), seção e modais de observações (link, checklist), modais de exclusão, insights Avião/Ônibus/Trem com selo de fonte e sazonalidade, seletor de origem e rótulos das 10 categorias. | Web | `Codigo/Pulso/web/src/components/features/trips/detail/TripDetailExpensesSection.jsx`, `Codigo/Pulso/web/src/components/features/trips/TripExpenseFormModal.jsx`, `Codigo/Pulso/web/src/components/features/trips/DeleteTripExpenseModal.jsx`, `Codigo/Pulso/web/src/components/features/trips/detail/TripDetailObservationsSection.jsx`, `Codigo/Pulso/web/src/components/features/trips/TripObservationFormModal.jsx`, `Codigo/Pulso/web/src/components/features/trips/DeleteTripObservationModal.jsx`, `Codigo/Pulso/web/src/components/features/trips/detail/TripTransportPriceInsights.jsx`, `Codigo/Pulso/web/src/components/features/trips/detail/TripOriginPicker.jsx`, `Codigo/Pulso/web/src/utils/tripExpenseCategories.js` |
| PULSO-TASK-059 | Frontend — trips.css e utilitários visuais | Folha `trips.css` (importada em `main.jsx`) com breakpoints de 1100px e 720px; `CurrencyFlag` (via `currencyFlags.js`); utilitários de bandeira, rótulo de destino e imagens de destino/país/Wikipedia. | Web | `Codigo/Pulso/web/src/styles/trips.css`, `Codigo/Pulso/web/src/components/features/trips/CurrencyFlag.jsx`, `Codigo/Pulso/web/src/utils/currencyFlags.js`, `Codigo/Pulso/web/src/utils/tripFlagImages.js`, `Codigo/Pulso/web/src/utils/tripDestinationDisplay.js`, `Codigo/Pulso/web/src/utils/tripDestinationImages.js`, `Codigo/Pulso/web/src/utils/tripCountryImages.js`, `Codigo/Pulso/web/src/utils/tripWikipediaImage.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | — | ⚠️ lacuna |
| Scenario 1b | `Codigo/Pulso/web/tests/unit/pages/tripsPage.test.jsx` | ✅ coberto |
| Scenario 1c | `Codigo/Pulso/web/tests/unit/pages/tripsPage.test.jsx`, `Codigo/Pulso/web/tests/unit/components/tripExpenseFormModal.test.jsx`, `Codigo/Pulso/web/tests/unit/utils/tripDetailUtils.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/web/tests/unit/utils/tripDetailUtils.test.js` | ⚠️ parcial |
| Scenario 3 | `Codigo/Pulso/web/tests/unit/utils/confirmDeleteMessages.test.js` | ⚠️ parcial |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | — | ⚠️ lacuna |
| Scenario 8 | — | ⚠️ lacuna |

## Divergências entre card e código
- ✅ Corrigido (PULSO-TASK-215): ~~**RN-070 / RF-040 no sentido inverso:** as pretensões são digitadas em BRL ("Valor estimado (R$)") e o web calcula o total na moeda local (`totalBrl ÷ bid`). O requisito descreve converter o custo da moeda do destino para BRL.~~ O valor é digitado na moeda da viagem e convertido para BRL; pretensões antigas seguem em BRL e são convertidas para a moeda local.
- ✅ Corrigido (PULSO-TASK-214): ~~**Cotação indisponível derruba a página:** `carregar()` aguarda `listarCotacoes` dentro do mesmo fluxo; um `502` do provider leva ao toast de erro e ao redirecionamento para `/trips`, em vez de mostrar "Cotação indisponível".~~
- ✅ Corrigido na página (PULSO-TASK-214): ~~Se a cotação vier sem `bid` válido, `calcTripTotalInCurrency` devolve o próprio valor em BRL, que a barra lateral formata como se fosse moeda estrangeira.~~ O `TripDetailPage` passa `totalMoeda` indefinido (exibe "—"); o utilitário mantém o comportamento antigo para outros chamadores.
- ✅ Corrigido (PULSO-TASK-213): ~~"Vincular meta" usa o fluxo de edição da viagem: em viagens com destino do GeoNames tende a falhar com `400` (ver PULSO-FEAT-024).~~
- A PULSO-TASK-059 lista `tripFlagImages.js` como fonte de `CurrencyFlag`, mas o componente usa `currencyFlags.js`.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-213 (BUG-03) — Aceitar destino do GeoNames na edição de viagem — ✅ corrigido: "Vincular meta" (que usa a edição da viagem) deixa de responder `400` em viagens com destino do GeoNames.
- PULSO-TASK-214 (BUG-19) — Não derrubar as telas de viagem quando a cotação falha — ✅ corrigido: falha em `listarCotacoes` não redireciona mais; a barra lateral mostra "Cotação indisponível" (também quando `bid` é nulo) e o total na moeda fica "—" (Scenario 1b).
- PULSO-TASK-215 (PRD-11) — Corrigir o sentido da conversão das pretensões (RN-070/RF-040) — ✅ corrigido: o `TripExpenseFormModal` (prop `valueCurrency`) rotula e formata o valor na moeda da viagem com "≈ R$" ao lado quando há cotação; a tabela mostra cada pretensão na moeda local com a conversão em R$; totais e breakdown usam `totalBrl`/`totalMoeda`/`valorBrl` da API (`resolveTripTotals`, com fallback ao cálculo antigo); edição de pretensão legada sem mudar o valor não reenvia o valor; viagem de grupo segue em BRL (Scenario 1c).
