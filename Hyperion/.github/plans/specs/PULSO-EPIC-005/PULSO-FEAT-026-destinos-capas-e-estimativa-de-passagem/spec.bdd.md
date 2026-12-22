# Spec BDD — Destinos, capas e estimativa de passagem

## Feature: Pipeline de destino, capa e média de passagem

### Scenario 1: Normalizar lugar do GeoNames
Given um lugar do GeoNames (ex.: Gramado, RS, Brasil, com `lat`/`lng`)
When `resolveFromGeoNamesPlace` é chamado
Then o retorno tem `destino: "Gramado, Brasil"`, `moedaSugerida: "BRL"`, `domestic: true` e `iata` do hub mais próximo (`POA`)
And `destinoMeta` traz `source: "geonames"`, `geonameId` e `catalogId: "GN-<id>"`, sem região redundante com a cidade ou o país
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/tripDestinationResolver.test.js` › "tripDestinationResolver" › "padroniza destino brasileiro com região", "evita região que contém o nome da cidade (ex.: Buenos Aires)", "evita repetir cidade como região (ex.: Tóquio)", "mapeia aeroporto hub mais próximo"

### Scenario 2: Fallback para o catálogo interno
Given que `GEONAMES_USERNAME` não está configurado (ou o GeoNames falha/retorna vazio)
When o usuário busca destinos (com ou sem termo)
Then o resultado vem do catálogo interno com `source: "catalog"` (ex.: "Gramado" encontrado; sugestões iniciais limitadas ao `limit`)
And `buildDestinoMetaFromCatalog` monta o `destinoMeta` a partir do `catalogId`
- **Evidência:** `Codigo/Pulso/api/tests/unit/providers/geonamesProvider.test.js` › "geonamesProvider" › "usa catálogo interno quando não há credencial GeoNames", "retorna sugestões iniciais sem termo de busca"; `Codigo/Pulso/api/tests/unit/constants/tripDestinationsCatalog.test.js` › "tripDestinationsCatalog" › "lista centenas de destinos estruturados", "monta destinoMeta a partir do catalogId"

### Scenario 3: Capa do destino
Given uma viagem sendo criada ou editada com destino resolvido
When `attachCoverImage` é executado
Then tenta até 4 títulos na Wikipedia (pt, en) e depois até 2 buscas no Commons, cada requisição com timeout de 5 s
And ignora resultados de clube, bandeira ou brasão; se nada for encontrado ou ocorrer erro, salva o `destinoMeta` sem `coverImageUrl`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/tripDestinationImageService.test.js` › "tripDestinationImageService" › "monta títulos geográficos a partir do destinoMeta", "monta buscas no commons com cidade e país", "prioriza wikipedia e ignora clube" (⚠️ parcial: `attachCoverImage` em si sem teste)

### Scenario 4: Média de passagem com estimativa regional
Given uma viagem do usuário para destino conhecido e sem credenciais Duffel/Amadeus
When envia `GET /api/viagens/:id/media-passagem?origem=GRU`
Then a API responde `200` com `disponivel: true`, `valorMedioBrl > 0`, `fonte: "estimativa"`, `idaVolta: true`, aeroportos de origem/destino e `hubReferencia` quando o destino usa aeroporto vizinho (ex.: Macaé → Rio de Janeiro/GIG)
And inclui `onibus` (Buser em rotas domésticas; internacional só de ida) e `trem` (ex.: Vitória-Minas entre BH e Vitória)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/tripFlightPriceService.test.js` › "tripFlightPriceService" › "retorna estimativa para destinos conhecidos", "retorna hub de referência quando destino usa aeroporto vizinho", "retorna ônibus com Buser em destinos domésticos", "mantém ônibus internacional só de ida", "resolve Vitória (ES) sem confundir com Rio"; `Codigo/Pulso/api/tests/unit/constants/tripTransportRoutes.test.js` › "tripTransportRoutes train estimates"

### Scenario 5: Ajuste sazonal e cidade de origem
Given a mesma rota em março e em julho, ou saindo de GRU e de GIG
When a média é calculada pela estimativa regional
Then julho aplica "Férias escolares de julho" e fica mais caro que março; Black Friday reduz; fora de janelas o fator é neutro
And a origem altera os valores (GIG → Buenos Aires mais caro que GRU)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/tripFlightPriceService.test.js` › "ajusta estimativa em férias de julho", "ajusta estimativas conforme a cidade de origem"; `Codigo/Pulso/api/tests/unit/constants/tripSeasonalPricing.test.js` › "tripSeasonalPricing"

### Scenario 6: Preço ao vivo (Duffel/Amadeus) com fallback
Given credenciais Duffel e/ou Amadeus configuradas
When a média é solicitada
Then usa Duffel; se não houver resultado, tenta Amadeus; com preço ao vivo, `fonte` é `"duffel"`/`"amadeus"` e não há ajuste sazonal
And erro do provider mantém silenciosamente a estimativa regional
- **Evidência:** `Codigo/Pulso/api/tests/unit/providers/duffelProvider.test.js` › "duffelProvider" › "retorna null sem credenciais", "calcula média das ofertas em BRL" (⚠️ parcial: Amadeus e a cadeia de fallback no service sem teste)

### Scenario 7: Destino desconhecido ou origem inválida
Given um destino que não casa com nenhum aeroporto conhecido, ou um `origem` fora da lista
When a média é solicitada
Then destino desconhecido retorna `200` com `disponivel: false` e "Ainda não temos estimativa de passagens para este destino."
And origem desconhecida cai para `GRU` (São Paulo)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/tripFlightPriceService.test.js` › "retorna indisponível para destino desconhecido" (⚠️ Lacuna: fallback de origem sem teste)

### Scenario 8: Média de passagem de viagem alheia (segurança)
Given uma viagem de outro usuário, ou requisição sem token
When envia `GET /api/viagens/:id/media-passagem`
Then a viagem é buscada por `{ id, usuarioId }` e a API responde `404` "Viagem não encontrada"; sem token, `401`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado
