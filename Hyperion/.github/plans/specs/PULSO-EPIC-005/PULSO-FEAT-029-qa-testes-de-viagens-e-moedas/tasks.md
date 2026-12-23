# Tasks — QA — testes de viagens e moedas

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-060 | QA — testes unitários viagens e moedas | 9 suítes Jest de API (as 8 da matriz + `duffelProvider`) e 3 suítes Vitest de web, todas unitárias e com providers externos mockados ou sem credencial. | Testes | `Codigo/Pulso/api/tests/unit/services/moedaService.test.js`, `Codigo/Pulso/api/tests/unit/services/tripDestinationResolver.test.js`, `Codigo/Pulso/api/tests/unit/services/tripDestinationImageService.test.js`, `Codigo/Pulso/api/tests/unit/services/tripFlightPriceService.test.js`, `Codigo/Pulso/api/tests/unit/constants/tripDestinationsCatalog.test.js`, `Codigo/Pulso/api/tests/unit/constants/tripSeasonalPricing.test.js`, `Codigo/Pulso/api/tests/unit/constants/tripTransportRoutes.test.js`, `Codigo/Pulso/api/tests/unit/providers/geonamesProvider.test.js`, `Codigo/Pulso/api/tests/unit/providers/duffelProvider.test.js`, `Codigo/Pulso/web/tests/unit/pages/tripsPage.test.jsx`, `Codigo/Pulso/web/tests/unit/utils/tripDestinationDisplay.test.js`, `Codigo/Pulso/web/tests/unit/utils/tripDestinationImages.test.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/moedaService.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/tripDestinationResolver.test.js`, `Codigo/Pulso/api/tests/unit/constants/tripDestinationsCatalog.test.js`, `Codigo/Pulso/api/tests/unit/providers/geonamesProvider.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/services/tripDestinationImageService.test.js`, `Codigo/Pulso/web/tests/unit/utils/tripDestinationImages.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/tripFlightPriceService.test.js`, `Codigo/Pulso/api/tests/unit/constants/tripSeasonalPricing.test.js`, `Codigo/Pulso/api/tests/unit/constants/tripTransportRoutes.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/providers/duffelProvider.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/web/tests/unit/pages/tripsPage.test.jsx`, `Codigo/Pulso/web/tests/unit/utils/tripDestinationDisplay.test.js` | ⚠️ parcial (TripsPage só valida o título) |

## Divergências entre card e código
- O card fala em regressão de "pretensões", mas não há teste de `viagemService` (CRUD, data futura, meta 1:1, pretensões, observações), `viagemRepository`, `viagemMapper` (`totalBrl`, RN-069) nem das rotas `/api/viagens` e `/api/moedas`.
- Sem testes para: limite/duplicidade de favoritas, `awesomeApiProvider` (cache de 5 min, fallback Frankfurter), `amadeusProvider`, `attachCoverImage`, `TripDetailPage`, conversor, favoritas, gráfico e modais do web, nem `tripDetailUtils`.
- Nenhum teste de isolamento entre usuários (viagem/pretensão de outro usuário → `404`).
- A suíte do `geonamesProvider` só cobre o caminho sem credencial; a chamada real ao GeoNames e o cache de 15 min não são exercitados.
