# Spec BDD — QA — testes de planejamento de compra

## Feature: O que as suítes de regressão garantem

### Scenario 1: Comprometimento da parcela na API
Given `calcComprometimento(4000, 12, 5000)`
When a suíte de utils da API roda
Then a parcela ≈ 333,33, o percentual é 6,7 e o nível é `saudavel`
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js` › "purchasePlanningUtils" › "calcula comprometimento da parcela"

### Scenario 2: Níveis e meses para comprar na API
Given percentuais de 25 e 35 e os pares (4000, 500) e (4000, 0)
When a suíte roda
Then 25 é `atencao`, 35 é `arriscado`, `calcMesesParaComprar(4000, 500)` = 8 e `calcMesesParaComprar(4000, 0)` = `null`
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js` › "purchasePlanningUtils" › "marca nível arriscado acima de 30%", "calcula meses para comprar"

### Scenario 3: Inferência de categoria
Given seis nomes de produtos de categorias distintas
When `inferirCategoria` é chamado
Then cada nome cai na categoria esperada, com OUTROS como padrão
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js` › "purchasePlanningUtils" › "infere categoria pelo nome"

### Scenario 4: Dicas do dia
Given a lista `DICAS`
When `selecionarDicasDoDia` é chamado com datas diferentes, iguais, quantidade 100 e lista vazia
Then retorna 4 dicas válidas, muda entre dias consecutivos, é determinístico na mesma data, nunca excede o total e retorna `[]` para lista vazia
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js` › "purchasePlanningUtils" › "seleciona sempre a quantidade pedida de dicas", "roda as dicas de forma diferente em dias diferentes", "é determinístico para a mesma data", "nunca retorna mais dicas do que as disponíveis"

### Scenario 5: Sobra mensal de 3 meses no service
Given o Prisma mockado com sobras de 1.000, 2.000 e 3.000
When `montarContexto('u1')` é chamado
Then `sobraMensal` é 2.000 e `transacao.groupBy` é chamado 3 vezes
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/purchasePlanningService.test.js` › "purchasePlanningService" › "calcula sobra mensal como média dos últimos 3 meses (RN-088)"

### Scenario 6: Conclusão da meta ao comprar
Given um item com `metaId` e meta ATIVA, com repositories mockados
When `marcarComprado('u1', 'item-1', {})` é chamado
Then `metaRepository.atualizar` é chamado com `('meta-1', 'u1', { status: 'CONCLUIDA', … })`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/purchasePlanningService.test.js` › "purchasePlanningService" › "conclui meta vinculada ao marcar item como comprado (RN-093)"

### Scenario 7: Utils do Web alinhados ao backend
Given as funções de `web/src/utils/purchasePlanningUtils.js`
When a suíte Vitest roda
Then o comprometimento bate com o da API (6,7%), renda 0 retorna `saudavel` sem erro, parcelas 0 viram 1, níveis seguem 20/30% e `shouldShowImpactAlert` é `false` em 20 e `true` em 20,1
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/purchasePlanningUtils.test.js` › "purchasePlanningUtils" › "calcula parcela e percentual de comprometimento", "marca nível de atenção e arriscado conforme o percentual", "retorna saudável sem estourar quando não há renda cadastrada", "usa parcelas mínimas de 1 mesmo com valor inválido", "mostra o alerta de impacto apenas acima de 20%", "classifica o nível de comprometimento pelos mesmos limiares do backend"

### Scenario 8: Painel, CRUD e vínculo de meta no service (PULSO-TASK-227)
Given os repositories mockados
When o painel é listado e itens são criados, editados, excluídos e desvinculados
Then o painel ordena por prioridade (ALTA, MEDIA, BAIXA), resume as categorias com rótulo e lista os comprados com `diasNaLista`
And a criação capitaliza o nome, infere a categoria, usa prioridade MEDIA e 12 parcelas por padrão (limite 1–48) e pode criar a meta junto; nome vazio ou valor 0 respondem `400`
And item comprado não é editado, corpo vazio responde `400` e item de outro usuário responde `404` sem gravar (editar, excluir, desvincular e comprar)
And comprar item já comprado, com categoria de receita ou sem a categoria "Compras" é recusado antes da transação
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/purchasePlanningService.test.js` › "listarPainel — painel completo (PULSO-TASK-227)", "criarItem (PULSO-TASK-227)", "editarItem, excluirItem e desvincularMeta (PULSO-TASK-227)", "marcarComprado — erros (PULSO-TASK-227)"; rotas (401 e isolamento) em `Codigo/Pulso/api/tests/integration/authIsolation.test.js`
