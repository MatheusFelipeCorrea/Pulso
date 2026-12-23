# Spec BDD — Backend — API de transações

## Feature: CRUD, listagem e resumo de transações em `/api/transacoes`

### Scenario 1: Criar uma receita com tags
Given um usuário autenticado com a categoria de RECEITA "c1" e a tag "tag1"
When ele envia `POST /api/transacoes` com `tipo=RECEITA`, `categoriaId=c1`, `recurso=DINHEIRO`, `valor=10`, data de hoje ou passada e `tags=["tag1"]`
Then a API responde `201` com a transação mapeada (DTO com `valor` em 2 casas, `categoria` e `tags`)
And a tag é vinculada à transação, a sequência (streak) é incrementada e uma notificação `RECEITA_REGISTRADA` é criada
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` › "cria transação, vincula tags e incrementa streak"

### Scenario 2: Listar transações paginadas
Given um usuário com 15 transações no período filtrado
When ele envia `GET /api/transacoes?pagina=2&limite=10`
Then a API responde `200` com o array da página 2 ordenado por `data` desc (desempate por `criadoEm` e `id`)
And os headers trazem `X-Total-Count: 15`, `X-Total-Pages: 2` e `X-Current-Page: 2`
And lançamentos de "ajuste de saldo de importação" não aparecem na lista
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` › "lista transações com paginação" (⚠️ parcial: headers, ordenação e exclusão do ajuste sem teste)

### Scenario 3: Resumo do período em modo fluxo e modo carteira
Given um usuário com receitas de 100,00 e despesas de 40,00 no período e sem recurso de saldo acumulado identificável
When ele envia `GET /api/transacoes/resumo`
Then a API responde `receitas.total="100.00"`, `despesas.total="40.00"`, `saldo="60.00"` e `modo="fluxo"`
And quando o filtro é `recurso=VR` (ou só há VR no período) o `modo` é `beneficio`, com `saldo` acumulado até `dataFim` e `saldoInicialPeriodo`
And quando o filtro é `recurso=DINHEIRO` o `modo` é `conta`; e com vários recursos no período o `modo` é `carteira` somando os saldos
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` › "calcula resumo por agregados", "calcula resumo em modo carteira para VR", "detecta modo carteira quando só há VR no período", "calcula resumo em modo conta para Dinheiro", "soma saldos acumulados quando TODOS tem VR e Dinheiro no período"

### Scenario 4: Obter opções de filtro
Given um usuário autenticado com categorias e tags cadastradas
When ele envia `GET /api/transacoes/filtros`
Then a API responde `200` com `categorias`, `tags` (apenas `id`, `nome`, `icone`, `cor`), `tipos`, `recursos` e `formulario` (`recursos`, `frequencias`, `ateQuando`)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionFilterService.test.js` › "retorna opções de filtro com categorias, tags e constantes"

### Scenario 5: Editar parcialmente uma transação
Given uma DESPESA existente do usuário com categoria "c1"
When ele envia `PATCH /api/transacoes/:id` com `valor=55` e `tags=["tag1","tag2"]`
Then só o campo `valor` é atualizado e as tags são substituídas (desvincula todas e vincula as novas) na mesma transação de banco
And a API responde `200` com a transação atualizada
And um `PATCH` com corpo vazio retorna `400` "Informe ao menos um campo para atualizar"
And `recorrente`/`regraRecorrencia` não são editáveis pelo `PATCH` (descartados pelo schema; a tela de edição não oferece o checkbox)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` › "edita transação e atualiza tags quando informado", "edita sem tags usando atualização simples e sem mexer nas tags" (⚠️ corpo vazio sem teste)

### Scenario 5b: Editar com tag inexistente não grava nada
Given uma DESPESA existente do usuário
When ele envia `PATCH /api/transacoes/:id` com `valor=99`, nova descrição e uma tag que não existe (ou é de outro usuário)
Then a API responde `404` "Uma ou mais tags não foram encontradas"
And nenhum campo nem vínculo de tag é alterado (as tags são validadas antes de qualquer escrita)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` › "não grava nada ao editar com tag inexistente (BUG-07)" (PULSO-TASK-187)

### Scenario 6: Rejeitar data futura e dados inválidos na criação
Given um usuário autenticado
When ele envia `POST /api/transacoes` não recorrente com data posterior a hoje
Then a API responde `400` "Transação não pode ter data futura"
And `valor` ≤ 0 retorna `400` "Valor deve ser maior que zero"; RECEITA/DESPESA sem `categoriaId` retorna `400` "Categoria é obrigatória"; categoria de outro tipo retorna `400` "Categoria incompatível com o tipo da transação"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` › "rejeita criação com categoria incompatível" (⚠️ parcial: data futura e mensagens Zod sem teste)

### Scenario 7: Acesso a transação inexistente ou de outro usuário
Given uma transação que não existe ou pertence a outro usuário
When o usuário envia `PATCH` ou `DELETE /api/transacoes/:id`
Then a API responde `404` "Transação não encontrada" (busca sempre filtrada por `usuarioId`)
And categoria ou tag de outro usuário retornam `404` "Categoria não encontrada" / "Uma ou mais tags não foram encontradas"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` › "editar retorna 404 quando não encontra transação", "rejeita excluir quando transação não existe"; `Codigo/Pulso/api/tests/integration/authIsolation.test.js` › "Isolamento entre usuários (TST-01)" › "transações: delete de recurso de outro usuário responde 404 sem efeitos" (PULSO-TASK-226; ⚠️ parcial: categoria/tag de outro usuário sem teste)

### Scenario 8: Requisição sem autenticação
Given um cliente sem token de acesso (ou com token inválido)
When ele chama qualquer rota de `/api/transacoes`
Then a API responde `401` "Token não fornecido ou inválido."
- **Evidência:** `Codigo/Pulso/api/tests/integration/authIsolation.test.js` › "Autenticação das rotas (TST-01)" › "get /api/transacoes sem token responde 401", "delete /api/transacoes/:id com token inválido responde 401" (PULSO-TASK-226)
