# Spec BDD — QA — testes de viagens e moedas

## Feature: O que as suítes de viagens e moedas garantem

### Scenario 1: Regressão do serviço de moedas
Given o `awesomeApiProvider` e o repository de favoritas mockados
When a suíte de `moedaService` roda
Then garante a conversão BRL→USD (`"178.57"` com `bid 5.6`), a semeadura das favoritas padrão, a normalização de `codigos` vindo como string e o histórico com ponto ao vivo e `atualizadoEm`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/moedaService.test.js` › "moedaService" › "converte BRL para USD", "garante favoritas padrão quando usuário não tem nenhuma", "lista cotações quando codigos vem como string da query", "monta histórico com pontos vindos apenas com timestamp"

### Scenario 2: Resolução de destinos e catálogo
Given lugares do GeoNames e o catálogo interno
When as suítes de resolver, catálogo e GeoNames rodam
Then garantem o rótulo "Cidade, País" sem região redundante, o hub IATA mais próximo, mais de 200 destinos no catálogo, a busca BR/internacional (ex.: Vitória-ES correta) e o fallback para o catálogo sem credencial
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/tripDestinationResolver.test.js` › "tripDestinationResolver"; `Codigo/Pulso/api/tests/unit/constants/tripDestinationsCatalog.test.js` › "tripDestinationsCatalog"; `Codigo/Pulso/api/tests/unit/providers/geonamesProvider.test.js` › "geonamesProvider"

### Scenario 3: Capa do destino (API e web)
Given respostas da Wikipedia/Commons simuladas
When as suítes de capa rodam
Then garantem títulos e buscas geográficas, a prioridade da Wikipedia, a rejeição de clube e bandeira, o uso da `coverImageUrl` salva e o reparo de thumbs com tamanho inválido
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/tripDestinationImageService.test.js` › "tripDestinationImageService" › "prioriza wikipedia e ignora clube"; `Codigo/Pulso/web/tests/unit/utils/tripDestinationImages.test.js` › "tripDestinationImages" › "usa coverImageUrl salva na API", "repara thumb wikimedia com tamanho inválido"; › "isPlaceWikiSummary" › "rejeita clube de futebol", "rejeita thumbnail de bandeira"

### Scenario 4: Estimativas de passagem, sazonalidade e trem
Given destinos conhecidos e desconhecidos, datas e origens variadas
When as suítes de passagem rodam
Then garantem a estimativa regional, o hub de referência, ônibus (Buser doméstico; internacional só de ida), o ajuste de férias de julho e de Black Friday, a variação por origem, trem só em rotas práticas e `disponivel: false` para destino desconhecido
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/tripFlightPriceService.test.js` › "tripFlightPriceService"; `Codigo/Pulso/api/tests/unit/constants/tripSeasonalPricing.test.js` › "tripSeasonalPricing"; `Codigo/Pulso/api/tests/unit/constants/tripTransportRoutes.test.js` › "tripTransportRoutes train estimates"

### Scenario 5: Provider de preço ao vivo
Given o `duffelProvider` com e sem credenciais
When a suíte roda
Then garante `null` sem credenciais e a média das ofertas em BRL com credenciais
- **Evidência:** `Codigo/Pulso/api/tests/unit/providers/duffelProvider.test.js` › "duffelProvider" › "retorna null sem credenciais", "calcula média das ofertas em BRL"

### Scenario 6: Página principal e rótulos de destino no web
Given os serviços de moedas, viagens e metas mockados
When as suítes web rodam
Then a `TripsPage` renderiza sem quebrar com o título "Viagens e Moedas"
And `formatTripDestinationDisplay` gera "Macaé, Brasil" a partir do `destinoMeta` e simplifica destinos legados ("Buenos Aires, Argentina")
- **Evidência:** `Codigo/Pulso/web/tests/unit/pages/tripsPage.test.jsx` › "TripsPage" › "renderiza sem quebrar"; `Codigo/Pulso/web/tests/unit/utils/tripDestinationDisplay.test.js` › "tripDestinationDisplay"
