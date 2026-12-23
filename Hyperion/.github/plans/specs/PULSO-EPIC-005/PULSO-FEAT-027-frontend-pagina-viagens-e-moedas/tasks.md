# Tasks — Frontend — página viagens e moedas

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-055 | Frontend — TripsPage, conversor e favoritas | Página `/trips` com carga paralela (`Promise.all`), status de atualização das cotações, conversor calculado no cliente a partir das cotações, carrossel de favoritas, modal de nova favorita e gráfico Recharts de histórico; clientes HTTP de moedas e viagens. | Web | `Codigo/Pulso/web/src/pages/TripsPage.jsx`, `Codigo/Pulso/web/src/components/features/trips/TripQuickConverter.jsx`, `Codigo/Pulso/web/src/components/features/trips/TripFavoriteCurrencies.jsx`, `Codigo/Pulso/web/src/components/features/trips/TripExchangeChart.jsx`, `Codigo/Pulso/web/src/components/features/trips/AddFavoriteCurrencyModal.jsx`, `Codigo/Pulso/web/src/services/moedaService.js`, `Codigo/Pulso/web/src/services/viagemService.js` |
| PULSO-TASK-056 | Frontend — TripFormModal, TripList e TripCard | Lista com estado vazio, cards com capa/pretensões/total/meta, modal criar/editar com busca de destino (debounce), seletor de moeda com cotação, meta opcional, vínculo a grupo ou viagem existente, e modal de exclusão. | Web | `Codigo/Pulso/web/src/components/features/trips/TripList.jsx`, `Codigo/Pulso/web/src/components/features/trips/TripCard.jsx`, `Codigo/Pulso/web/src/components/features/trips/TripFormModal.jsx`, `Codigo/Pulso/web/src/components/features/trips/DeleteTripModal.jsx`, `Codigo/Pulso/web/src/components/features/trips/DestinationSearchPicker.jsx`, `Codigo/Pulso/web/src/components/features/trips/CurrencySearchPicker.jsx`, `Codigo/Pulso/web/src/components/features/trips/TripDestinationTitle.jsx` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/web/tests/unit/pages/tripsPage.test.jsx` | ⚠️ parcial |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | `Codigo/Pulso/web/tests/unit/utils/tripDestinationImages.test.js` | ⚠️ parcial |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | `Codigo/Pulso/web/tests/unit/utils/confirmDeleteMessages.test.js` | ⚠️ parcial |
| Scenario 8 | — | ⚠️ lacuna |
| Scenario 8b | `Codigo/Pulso/web/tests/unit/pages/tripsPage.test.jsx` | ✅ coberto |

## Divergências entre card e código
- O conversor não usa `GET /moedas/converter` (o `converterMoeda` do web fica sem uso); a conversão é feita no navegador com as cotações das favoritas.
- O texto "Atualizado há X min" é calculado só na renderização e não se atualiza sozinho com a página aberta.
- ✅ Corrigido (PULSO-TASK-213): ~~Editar uma viagem com destino vindo do GeoNames tende a falhar com `400` por causa do schema de edição da API (ver PULSO-FEAT-024).~~
- ✅ Corrigido (PULSO-TASK-214): ~~Falha em `GET /moedas/favoritas` (ex.: `502` do provider de cotações) derruba a carga inteira da página, inclusive a lista de viagens, por causa do `Promise.all`.~~
- ~~Existem arquivos vazios legados em `Codigo/Pulso/web/src/components/features/trips/` (`TripCard/`, `TripList/`, `TripForm/`, `CurrencyConverter/`, `CurrencyChart/`) e `Codigo/Pulso/web/src/pages/Trips.jsx`, sem uso.~~ ✅ Corrigido em PULSO-TASK-229.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-213 (BUG-03) — Aceitar destino do GeoNames na edição de viagem — ✅ corrigido: o `PATCH /api/viagens/:id` aceita o mesmo `destinoMeta` da criação, então o `TripFormModal` edita viagens do GeoNames sem `400`.
- PULSO-TASK-214 (BUG-19) — Não derrubar as telas de viagem quando a cotação falha — ✅ corrigido: falha em `GET /moedas/favoritas` não interrompe o `Promise.all`; a lista carrega e o cabeçalho mostra "Cotação indisponível no momento" (Scenario 8b).
- PULSO-TASK-229 (TST-04) — Remover arquivos vazios legados do web — ✅ corrigido: removidos as subpastas vazias de `components/features/trips/`, `pages/Trips.jsx`, `pages/TripDetail.jsx`, `hooks/useTrips.js`, `hooks/useCurrency.js`, `services/tripService.js`, `services/currencyService.js`, `store/slices/tripSlice.js` e `schemas/tripSchemas.js` (0 bytes, sem import); os componentes reais em `trips/*.jsx` não mudaram.
