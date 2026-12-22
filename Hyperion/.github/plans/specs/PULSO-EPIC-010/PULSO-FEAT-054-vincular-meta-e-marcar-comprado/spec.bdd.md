# Spec BDD — Vincular meta e marcar comprado

## Feature: Integração do planejamento de compra com metas e transações

### Scenario 1: "Comprei!" registra despesa por padrão e conclui a meta vinculada em transação
Given um item DESEJADO "Notebook" de R$ 3.000 vinculado a uma meta ATIVA do usuário
And o usuário possui a categoria de despesa "Compras"
When ele faz `POST /api/planejamento-compra/:id/comprar` com corpo vazio (ou `registrarTransacao: true`)
Then a resposta é 200 com o item mapeado
And em uma única transação de banco (`prisma.$transaction`), é criada uma transação DESPESA de R$ 3.000, recurso `DINHEIRO`, descrição "Compra: Notebook", data de hoje e não recorrente
And o item passa a COMPRADO com `compradoEm` e `transacaoId` preenchidos
And a meta passa a CONCLUIDA com `concluidaEm` preenchido
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/purchasePlanningService.test.js` › "purchasePlanningService" › "conclui meta vinculada ao marcar item como comprado (RN-093)"; `Codigo/Pulso/web/tests/unit/pages/purchasePlanningPage.test.jsx`

### Scenario 1b: "Comprei!" sem registrar despesa (RN-092)
Given um item DESEJADO vinculado a uma meta ATIVA do usuário
When ele faz `POST /api/planejamento-compra/:id/comprar` com `{ "registrarTransacao": false }`
Then nenhuma transação de despesa é criada (e não exige a categoria "Compras")
And em transação de banco, a meta passa a CONCLUIDA e o item passa a COMPRADO com `transacaoId: null`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/purchasePlanningService.test.js` › "marca item como comprado sem registrar despesa quando registrarTransacao=false (RN-092 / PULSO-TASK-207)"; `Codigo/Pulso/web/tests/unit/pages/purchasePlanningPage.test.jsx`

### Scenario 2: Comprar com categoria e recurso informados
Given um item DESEJADO sem meta
When o usuário faz `POST /:id/comprar` com `{ "categoriaId": "<despesa do usuário>", "recurso": "VR" }`
Then a despesa é criada nessa categoria com recurso `VR`
And nenhuma meta é alterada
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 3: Vincular meta existente ajustando o valor alvo
Given um item DESEJADO de R$ 2.500 e uma meta do usuário
When ele faz `POST /:id/vincular-meta` com `{ "metaId": "<id>", "ajustarMetaValor": true }`
Then a resposta é 200 com `meta` preenchida (nome, valores, percentual, status)
And o `valorAlvo` da meta passa a R$ 2.500
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4: Criar meta no fluxo de vínculo
Given um item DESEJADO "Bicicleta" de R$ 1.800
When o usuário faz `POST /:id/vincular-meta` com `{ "criarMeta": { "prazo": "2027-06-30T00:00:00.000Z" } }`
Then é criada a meta "Comprar: Bicicleta" com `valorAlvo` R$ 1.800, tipo inferido pelo prazo e prioridade do item
And o item fica vinculado a ela
And ao desvincular (`DELETE /:id/vincular-meta`) a resposta é 200 com `meta: null`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 5: Meta indisponível na criação ou vínculo do item
Given uma meta do usuário com status CONCLUIDA ou CANCELADA
When ele cria um item com `{ "vincularMeta": true, "metaId": "<id>" }` ou chama `POST /:id/vincular-meta` com `{ "metaId": "<id>" }`
Then a resposta é 400 com "Meta indisponível para vínculo"
And com `metaId` inexistente a resposta é 404 com "Meta não encontrada"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/purchasePlanningService.test.js` › "vincularMeta (SEC-02 / PULSO-TASK-173)" › "recusa vínculo com meta %s respondendo 400"

### Scenario 6: Vínculo sem meta ou em item comprado
Given um item do usuário
When ele faz `POST /:id/vincular-meta` sem `metaId` nem `criarMeta`
Then a resposta é 400 com "Informe uma meta para vincular"
And se o item já estiver COMPRADO a resposta é 400 com "Item já foi comprado"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 7: Erros ao marcar comprado
Given um item do usuário
When ele faz `POST /:id/comprar`
Then se o item já estiver COMPRADO a resposta é 400 com "Item já foi marcado como comprado"
And se não existir a categoria "Compras" (sem `categoriaId`) a resposta é 404 com "Categoria Compras não encontrada"
And se `categoriaId` for de RECEITA ou não for do usuário a resposta é 400 com "Categoria inválida para despesa"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 8: Segurança — item ou meta de outro usuário
Given um item que pertence a outro usuário
When o usuário autenticado chama `vincular-meta` (POST/DELETE) ou `comprar` nesse item
Then a resposta é 404 com "Item não encontrado"
And quando `POST /:id/vincular-meta` recebe `metaId` de outro usuário, a resposta é 404 com "Meta não encontrada" sem gravar vínculo nem expor dados da meta alheia
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/purchasePlanningService.test.js` › "vincularMeta (SEC-02 / PULSO-TASK-173)" › "responde 404 quando a meta pertence a outro usuário ou não existe"
