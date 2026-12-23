# Tasks — Destinos, capas e estimativa de passagem

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-054 | Backend — destinos, capas e media-passagem | Provider GeoNames (cache de 15 min, timeout de 8 s, fallback para o catálogo), resolver de destino com hub aéreo mais próximo, catálogo BR/internacional, serviço de capa Wikipedia/Commons, serviço de média de passagem (Duffel → Amadeus → estimativa regional + sazonal) com insights de ônibus e trem. | API | `Codigo/Pulso/api/src/providers/geonamesProvider.js`, `Codigo/Pulso/api/src/services/tripDestinationResolver.js`, `Codigo/Pulso/api/src/constants/tripDestinationsCatalog.js`, `Codigo/Pulso/api/src/constants/tripDestinationAirports.js`, `Codigo/Pulso/api/src/constants/tripAirportHubs.js`, `Codigo/Pulso/api/src/services/tripDestinationImageService.js`, `Codigo/Pulso/api/src/services/tripFlightPriceService.js`, `Codigo/Pulso/api/src/constants/tripSeasonalPricing.js`, `Codigo/Pulso/api/src/constants/tripTransportRoutes.js`, `Codigo/Pulso/api/src/providers/duffelProvider.js`, `Codigo/Pulso/api/src/providers/amadeusProvider.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/tripDestinationResolver.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/providers/geonamesProvider.test.js`, `Codigo/Pulso/api/tests/unit/constants/tripDestinationsCatalog.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/services/tripDestinationImageService.test.js` | ⚠️ parcial |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/tripFlightPriceService.test.js`, `Codigo/Pulso/api/tests/unit/constants/tripTransportRoutes.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/tripFlightPriceService.test.js`, `Codigo/Pulso/api/tests/unit/constants/tripSeasonalPricing.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/providers/duffelProvider.test.js` | ⚠️ parcial |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/services/tripFlightPriceService.test.js` | ⚠️ parcial |
| Scenario 8 | — | ⚠️ lacuna |

## Divergências entre card e código
- ~~O card documenta `?origemId=`; a rota valida e lê `?origem=` (até 4 caracteres). O web envia `origem`, então funciona, mas o contrato do card está desatualizado.~~ ✅ Corrigido em PULSO-TASK-230.
- A capa é resolvida de forma síncrona no `POST`/`PATCH`: até 10 requisições sequenciais de 5 s no pior caso. A listagem já evita isso, mas criar/editar ainda pode ficar lento ou estourar o tempo limite serverless.
- `resolveTripCoverImage` grava URLs com largura `420px`, que o próprio serviço (`isBrokenCoverUrl`/`repairWikiThumbUrl`) considera quebradas e corrige para `330px` só em edições seguintes e no web.
- A cadeia Duffel → Amadeus → estimativa e o `amadeusProvider` não têm teste.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-230 (TST-05) — Atualizar cards desatualizados — ✅ corrigido: PULSO-FEAT-026 e PULSO-TASK-054 documentam `?origem=` (até 4 caracteres).
