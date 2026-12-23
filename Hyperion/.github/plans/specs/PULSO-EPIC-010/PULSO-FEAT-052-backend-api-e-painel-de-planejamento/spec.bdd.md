# Spec BDD — Backend — API e painel de planejamento

## Feature: CRUD de itens desejados e painel agregado

### Scenario 1: Listar o painel de planejamento
Given um usuário autenticado com itens DESEJADO de prioridades BAIXA, ALTA e MEDIA
And itens COMPRADO no histórico
When ele faz `GET /api/planejamento-compra`
Then a resposta é 200 com `resumo`, `itens` e `comprados`
And `itens` contém só itens DESEJADO, na ordem ALTA → MEDIA → BAIXA
And `comprados` traz no máximo 8 itens, do mais recente para o mais antigo (`compradoEm` desc)
And `resumo` traz `totalValor`, `totalItens`, `mediaImpactoRenda`, `rendaMensal`, `sobraMensal`, `categorias` e 4 `dicas`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado do `listarPainel`

### Scenario 2: Criar item sem categoria (inferência e defaults)
Given um usuário autenticado
When ele faz `POST /api/planejamento-compra` com `{ "nome": "notebook gamer", "valorEstimado": 4000 }`
Then a resposta é 201 com o item mapeado
And o nome é salvo capitalizado ("Notebook gamer")
And a categoria é inferida como `ELETRONICOS`
And `prioridade` = MEDIA, `simularParcelas` = true, `parcelas` = 12, `status` = DESEJADO
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js` › "purchasePlanningUtils" › "infere categoria pelo nome" (só a inferência; o fluxo `criarItem` não tem teste)

### Scenario 3: Editar item parcialmente
Given um item DESEJADO do usuário
When ele faz `PATCH /api/planejamento-compra/:id` com `{ "parcelas": 24, "prioridade": "ALTA" }`
Then a resposta é 200 com o item atualizado e as simulações recalculadas
And campos não enviados permanecem inalterados
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4: Excluir item
Given um item do usuário
When ele faz `DELETE /api/planejamento-compra/:id`
Then a resposta é 204 sem corpo
And o item deixa de aparecer no painel
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 5: Bloquear edição de item comprado
Given um item com status COMPRADO
When o usuário faz `PATCH /api/planejamento-compra/:id`
Then a resposta é 400 com a mensagem "Itens comprados não podem ser editados"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Payload inválido
Given um usuário autenticado
When ele cria um item com `valorEstimado` 0, `parcelas` 60 ou nome vazio
Then a resposta é 400 (validação Zod via `validateMiddleware`)
And ao editar com corpo vazio a resposta é 400 com "Informe ao menos um campo para atualizar"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 7: Item de outro usuário
Given um item que pertence a outro usuário
When o usuário autenticado faz `PATCH` ou `DELETE` em `/api/planejamento-compra/:id`
Then a resposta é 404 com a mensagem "Item não encontrado"
And o item do outro usuário não é alterado
- **Evidência:** `Codigo/Pulso/api/tests/integration/authIsolation.test.js` › "Isolamento entre usuários (TST-01)" › "planejamento de compras: delete de recurso de outro usuário responde 404 sem efeitos" (PULSO-TASK-226; `PATCH` sem teste de rota)

### Scenario 8: Acesso sem autenticação
Given uma requisição sem token JWT
When ela chama qualquer rota de `/api/planejamento-compra`
Then a resposta é 401 com "Token não fornecido ou inválido."
- **Evidência:** `Codigo/Pulso/api/tests/integration/authIsolation.test.js` › "Autenticação das rotas (TST-01)" › "get /api/planejamento-compra sem token responde 401", "delete /api/planejamento-compra/:id com token inválido responde 401" (PULSO-TASK-226)
