# Spec BDD — Backend — API de metas

## Feature: CRUD, listagem paginada e resumo de metas pessoais

### Scenario 1: Criar meta com prazo futuro e tipo inferido
Given um usuário autenticado
When envia `POST /api/metas` com `{ nome, valorAlvo, prazo }` (prazo futuro, sem `tipo`)
Then a API responde `201` com o DTO da meta (`valorAlvo` como string com 2 casas, `status` `ATIVA`, `aportes: []`)
And o `tipo` é inferido pelo prazo (até 6 meses → `CURTO_PRAZO`; senão `LONGO_PRAZO`)
And `gamificationService.processarAposCriarMeta` é chamado (conquista `PRIMEIRA_META` na primeira meta)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/metaService.test.js` › "metaService" › "cria meta com tipo inferido" (⚠️ o teste não verifica o `tipo` inferido nem a gamificação)

### Scenario 2: Prazo não futuro (RN-061)
Given um usuário autenticado
When cria (ou edita enviando `prazo`) uma meta com prazo igual ou anterior à data de hoje no fuso da aplicação
Then a API responde `400` "Prazo da meta deve ser uma data futura"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/metaService.test.js` › "metaService" › "rejeita meta com prazo no passado" (edição sem teste)

### Scenario 3: Listagem paginada com filtros
Given um usuário com várias metas
When envia `GET /api/metas?status=ATIVA&busca=viagem&prazoInicio=2026-01-01&prazoFim=2026-12-31&pagina=2&limite=10`
Then a API responde `200` com o array de metas do usuário, ordenado por `prazo` ascendente
And seta `X-Total-Count`, `X-Total-Pages` (mínimo 1) e `X-Current-Page`
And `busca` filtra por nome (contém, case-insensitive) e o intervalo de prazo usa início/fim do dia no fuso da aplicação
- **Evidência:** ⚠️ Lacuna: sem teste automatizado dos filtros (cabeçalhos cobertos no Scenario 3b)

### Scenario 3b: Limite de página acima de 100
Given um usuário com 250 metas
When envia `GET /api/metas?limite=150`
Then a validação responde `400` (o schema aceita `limite` de 1 a 100)
And se o service receber um limite maior por outro caminho, `X-Total-Pages` é calculado com o teto efetivo de 100 (250 metas → 3 páginas), igual ao corte do repositório
- **Evidência:** `Codigo/Pulso/api/tests/unit/schemas/metaSchemas.test.js` › "listarMetasQuerySchema (BUG-16a)"; `Codigo/Pulso/api/tests/unit/controllers/metaController.test.js` › "metaController.listar — cabeçalhos de paginação (BUG-16a)" (PULSO-TASK-200)

### Scenario 4: Resumo agregado
Given um usuário com metas ativas, pausadas e concluídas e aportes registrados
When envia `GET /api/metas/resumo`
Then a API responde `200` com `totalEmMetas`, `totalAcumulado` e `progressoMedio` (apenas metas ATIVA + PAUSADA), `metasAtivas`, `sugestaoMensal` (soma das metas ATIVA)
And `categorias` (`curtoPrazo`, `longoPrazo`, `concluidas`, `pausadas`), `contadores` (`todas` = ativas + pausadas + concluídas, `canceladas` à parte)
And `atividadeRecente` com até 15 itens (aportes e conclusões) em ordem decrescente de data
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 5: Edição parcial e validações
Given uma meta ATIVA com `valorAtual` 500
When envia `PATCH /api/metas/:id` com `{ valorAlvo: 400 }`
Then a API responde `400` "Valor alvo não pode ser menor que o valor já acumulado"
And um body vazio responde `400` "Informe ao menos um campo para atualizar"
And alterar `prazo` sem enviar `tipo` recalcula o `tipo`; meta CANCELADA responde `400` "Meta cancelada não pode ser editada. Crie uma nova meta"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Excluir meta
Given uma meta do usuário com aportes e vinculada a uma viagem
When envia `DELETE /api/metas/:id`
Then a API responde `204` sem corpo
And os aportes são removidos em cascata e a viagem fica com `metaId = null` (`onDelete: SetNull`)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 7: Meta de outro usuário (segurança)
Given uma meta que pertence a outro usuário
When o usuário autenticado tenta `PATCH` ou `DELETE` em `/api/metas/:id`
Then a API responde `404` "Meta não encontrada" (consultas filtradas por `usuarioId`)
And listagem e resumo retornam apenas metas do próprio usuário
And um `usuarioId` enviado no corpo é ignorado (vale sempre o usuário do token)
- **Evidência:** `Codigo/Pulso/api/tests/integration/authIsolation.test.js` › "Isolamento entre usuários (TST-01)" › "metas: delete de recurso de outro usuário responde 404 sem efeitos", "aportes de metas: …", "usa sempre o usuário do token, ignorando usuarioId enviado no corpo" (PULSO-TASK-226; listagem/resumo seguem sem teste de rota)

### Scenario 8: Requisição não autenticada
Given uma requisição sem token de acesso
When chama qualquer rota de `/api/metas`
Then a API responde `401` "Token não fornecido ou inválido."
And token inválido, expirado, assinado com outro segredo ou de outro tipo (ex.: troca OAuth) também responde `401`
- **Evidência:** `Codigo/Pulso/api/tests/integration/authIsolation.test.js` › "Autenticação das rotas (TST-01)" › "get /api/metas sem token responde 401", "delete /api/metas/:id com token inválido responde 401", "rejeita token expirado", "rejeita token que não é de acesso (ex.: troca OAuth)" (PULSO-TASK-226)
