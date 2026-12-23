# Spec BDD — Backend — API de viagens

## Feature: CRUD de viagens pessoais em `/api/viagens`

### Scenario 1: Criar viagem com destino da lista
Given um usuário autenticado
And um destino escolhido na lista (`destinoMeta` com `catalogId` do catálogo ou `geonameId` do GeoNames)
When envia `POST /api/viagens` com `{ destino, destinoMeta, moeda: "USD", dataPrevista: <data futura> }`
Then o destino é revalidado no servidor (`resolverDestinoPayload`) e a capa é anexada em `destinoMeta.coverImageUrl`
And a API responde `201` com a viagem mapeada (`totalBrl: "0.00"`, `despesas: []`, `observacoes: []`, `meta: null`)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado de `viagemService`/rotas (só o resolver é testado em `Codigo/Pulso/api/tests/unit/services/tripDestinationResolver.test.js`)

### Scenario 2: Listar, detalhar e resumir viagens
Given um usuário com várias viagens (RF-042)
When envia `GET /api/viagens`, `GET /api/viagens/:id` e `GET /api/viagens/resumo`
Then a lista vem ordenada por `dataPrevista` ascendente, sem hidratar capas (evita timeout serverless)
And o resumo retorna `{ quantidadeViagens, totalPlanejadoBrl }` (soma dos `totalBrl` com 2 casas)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 3: Vincular meta financeira (RN-072)
Given uma meta ativa do usuário ainda não vinculada
When cria ou edita a viagem com `metaId`
Then a viagem passa a trazer `meta: { id, nome, valorAlvo, valorAtual, percentual, status }`
And enviar `metaId: null` na edição remove o vínculo
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4: Editar e excluir viagem
Given uma viagem do usuário
When envia `PATCH /api/viagens/:id` com ao menos um campo, ou `DELETE /api/viagens/:id`
Then o `PATCH` revalida só os campos enviados e responde `200` com a viagem atualizada
And o `DELETE` responde `204` e remove pretensões e observações em cascata
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4b: Editar viagem com destino do GeoNames (PULSO-TASK-213 / BUG-03)
Given uma viagem cujo `destinoMeta` veio do GeoNames (`source: "geonames"`, `geonameId`, `catalogId: "GN-…"`)
When envia `PATCH /api/viagens/:id` reenviando esse `destinoMeta` (edição comum ou "Vincular meta")
Then o schema de edição preserva os mesmos campos aceitos na criação (`source`, `geonameId`, `region`, `lat`, `lng`, `hubIata`)
And o destino é resolvido pelo ramo do GeoNames e a API não responde `400`
- **Evidência:** `Codigo/Pulso/api/tests/unit/schemas/viagemSchemas.test.js` › "edição preserva os mesmos campos de destino aceitos na criação", "editar viagem com destino do GeoNames (após validação) não responde 400"

### Scenario 5: Busca de destinos e origens
Given um usuário autenticado
When envia `GET /api/viagens/destinos?q=Gramado&limit=10` e `GET /api/viagens/origens`
Then os destinos vêm do GeoNames (`source: "geonames"`, `total: null`) ou, sem credencial, do catálogo (`source: "catalog"`, `total` = tamanho do catálogo); `limit` é limitado a 1–50
And as origens retornam `{ origens: [{ id, code, label, cidade, busOrigin }] }` (GRU, GIG, CNF, BSB, CWB, POA, SSA, REC, FOR, FLN)
- **Evidência:** `Codigo/Pulso/api/tests/unit/providers/geonamesProvider.test.js` › "geonamesProvider" › "usa catálogo interno quando não há credencial GeoNames", "retorna sugestões iniciais sem termo de busca" (⚠️ parcial: service/rota sem teste)

### Scenario 6: Validações de domínio
Given um usuário autenticado
When cria/edita com data de hoje ou passada, moeda fora do catálogo, destino digitado livre ou divergente da opção escolhida, ou `PATCH` com corpo vazio
Then a API responde `400` com "Data prevista deve ser futura", "Moeda não suportada", "Selecione um destino da lista de sugestões." / "O destino informado não corresponde à opção selecionada." ou "Informe ao menos um campo para atualizar"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 7: Conflitos de meta
Given uma meta já vinculada a outra viagem do usuário, ou um `metaId` inexistente
When cria ou edita a viagem com esse `metaId`
Then a API responde `409` "Esta meta já está vinculada a outra viagem" (também em corrida, via P2002 em `meta_id` no `errorMiddleware`) ou `404` "Meta financeira não encontrada"
And, se a meta for excluída depois, a viagem permanece com `metaId = null` (RN-073, `onDelete: SetNull`)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 8: Isolamento por usuário e autenticação (segurança)
Given uma viagem que pertence a outro usuário, ou uma requisição sem token
When chama `GET/PATCH/DELETE /api/viagens/:id`
Then a consulta filtra por `{ id, usuarioId }` e a API responde `404` "Viagem não encontrada"
And sem autenticação o `authMiddleware` responde `401`; `:id` que não é CUID responde `400`
- **Evidência:** `Codigo/Pulso/api/tests/integration/authIsolation.test.js` › "Isolamento entre usuários (TST-01)" › "viagens: get de recurso de outro usuário responde 404 sem efeitos", "viagens (exclusão): delete de recurso de outro usuário responde 404 sem efeitos"; "Autenticação das rotas (TST-01)" › "get /api/viagens sem token responde 401", "get /api/viagens/:id com token inválido responde 401" (PULSO-TASK-226; `PATCH` e `:id` não CUID sem teste de rota)
