# Destinos, capas e estimativa de passagem

- **Card:** PULSO-FEAT-026 · **Épico:** PULSO-EPIC-005 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** nenhum RF/RN citado no card (apoia RF-037 e o contexto do épico)

## User Story
Como usuário planejando uma viagem, quero escolher o destino em uma lista confiável, ver uma foto do lugar e ter uma estimativa de quanto custa chegar lá (avião, ônibus, trem), para decidir e orçar melhor.

## Critérios de Aceite (alto nível)
- [x] `tripDestinationResolver` normaliza um lugar do GeoNames em `destino` ("Cidade, País") + `destinoMeta` (país, moeda sugerida, doméstico, hub IATA mais próximo).
- [x] Sem `GEONAMES_USERNAME`, ou com falha/zero resultados no GeoNames, a busca usa o catálogo interno BR + internacional (mais de 200 destinos).
- [x] `attachCoverImage` resolve `destinoMeta.coverImageUrl` no criar/editar (Wikipedia pt/en, depois Commons), rejeitando bandeiras, brasões e clubes; falha não bloqueia o salvamento.
- [x] A listagem `GET /viagens` não hidrata capas.
- [x] `GET /api/viagens/:id/media-passagem?origem=` retorna avião (Duffel → Amadeus → estimativa regional), ônibus e trem, com ajuste sazonal só na estimativa.
- [ ] Parâmetro `origemId` do card: a rota usa `origem` (ver Divergências).

## Fora de Escopo
- Exibição dos insights e do seletor de origem (PULSO-FEAT-028).
- Capa assíncrona na criação (pendência do épico).
