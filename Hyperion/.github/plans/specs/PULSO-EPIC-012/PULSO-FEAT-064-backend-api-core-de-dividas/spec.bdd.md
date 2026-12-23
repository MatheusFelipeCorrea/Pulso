# Spec BDD — Backend — API core de dívidas

## Feature: CRUD autenticado de dívidas pessoais em `/api/dividas`

### Scenario 1: Criar empréstimo "me devem" com dados válidos
Given um usuário autenticado
And a data atual é 10/01/2026
When ele envia `POST /api/dividas` com `direcao: "ME_DEVEM"`, `nomePessoa: "  Carlos  "`, `valor: 100`, `dataEmprestimo: "2026-01-09"`, `prazoDevolucao: "2026-01-15"` e `observacao: "  Pagamento combinado  "`
Then a API responde 201 com a dívida criada
And `nomePessoa` vem normalizado como "Carlos" e a observação sem espaços nas bordas
And `valor` = "100.00", `valorPago` = "0.00", `valorRestante` = "100.00" e `pagamentos` = []
And nenhuma transação é criada (RN-079)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/debtService.test.js` › "debtService" › "cria dívida com payload validado e retorna objeto mapeado" (status 201 do controller sem teste)

### Scenario 2: Listar dívidas com paginação
Given um usuário autenticado com dívidas cadastradas
When ele envia `GET /api/dividas?pagina=2&limite=1`
Then a API responde 200 com o array de dívidas mapeadas (valores em string com 2 casas)
And os headers `X-Total-Count`, `X-Total-Pages` e `X-Current-Page` refletem o total e a página
And o service sincroniza a quitação de cada item antes de devolvê-lo
And antes de paginar, as dívidas com pagamentos têm a coluna `quitada` alinhada ao saldo, para que o filtro `quitada`/`direcao` seja aplicado no banco e o `X-Total-Count` corresponda aos itens filtrados (PULSO-TASK-210)
And o controller usa os filtros convertidos pelo schema (`quitada` booleano, `pagina`/`limite` numéricos), entregues pelo `validateMiddleware` desde a PULSO-TASK-231 (o reparse no controller ficou como salvaguarda)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/debtService.test.js` › "debtService" › "lista dívidas com paginação e mapeamento", "paginação coerente com o filtro (PULSO-TASK-210)"; `Codigo/Pulso/api/tests/unit/controllers/debtController.test.js` › "debtController.listar (PULSO-TASK-210)"; `Codigo/Pulso/api/tests/unit/middlewares/validateMiddleware.test.js` › "validateMiddleware com Express 5 real (PULSO-TASK-231, BUG-26)"

### Scenario 3: Editar dívida em aberto com campos parciais
Given uma dívida em aberto do usuário
When ele envia `PATCH /api/dividas/:id` com `nomePessoa`, `valor: 99.9`, `prazoDevolucao: "2026-01-13"` e `observacao: " ok "`
Then a API responde 200 com a dívida atualizada
And somente os campos enviados são persistidos, com nome normalizado e observação aparada
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/debtService.test.js` › "debtService" › "edita dívida com campos opcionais"

### Scenario 4: Excluir dívida em aberto
Given uma dívida em aberto do usuário
When ele envia `DELETE /api/dividas/:id`
Then a API responde 204 sem corpo
And a dívida é removida (pagamentos em cascata)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/debtService.test.js` › "debtService" › "exclui dívida em aberto"

### Scenario 5: Rejeitar data de empréstimo futura
Given um usuário autenticado
When ele cria uma dívida com `dataEmprestimo: "2099-12-31"`
Then a API responde 400 com a mensagem "Data do empréstimo não pode ser futura"
And nada é gravado
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/debtService.test.js` › "debtService" › "rejeita dívida com data de empréstimo futura"

### Scenario 6: Rejeitar prazo de devolução igual ou anterior ao empréstimo
Given um usuário autenticado
When ele cria uma dívida com `dataEmprestimo: "2026-01-09"` e `prazoDevolucao: "2026-01-09"`
Then a API responde 400 com a mensagem "Prazo de devolução deve ser posterior à data do empréstimo"
When ele edita uma dívida com prazo salvo em 05/01/2026 enviando só `dataEmprestimo: "2026-01-08"` (ou igual ao prazo)
Then a API responde 400 com a mesma mensagem e nada é gravado (PULSO-TASK-211)
And se a nova data for anterior ao prazo salvo, ou se a dívida não tiver prazo, a edição é aceita sem alterar o prazo
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/debtService.test.js` › "debtService" › "rejeita prazo de devolução no mesmo dia do empréstimo", "editar só a data do empréstimo (PULSO-TASK-211)"

### Scenario 7: Bloquear edição de dívida quitada ou com valor abaixo do já pago
Given uma dívida já quitada do usuário
When ele envia `PATCH /api/dividas/:id`
Then a API responde 400 com a mensagem "Não é possível editar uma dívida já quitada"
And, para uma dívida em aberto com R$ 60,00 já pagos, editar `valor` para 50 responde 400 com "Valor total não pode ser menor que o valor já pago"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 8: Isolamento por usuário e exigência de autenticação
Given uma dívida que pertence a outro usuário (ou um id inexistente)
When o usuário autenticado tenta editar ou excluir essa dívida
Then a API responde 404 com a mensagem "Dívida não encontrada" (busca filtrada por `usuarioId`)
And uma requisição sem token em qualquer rota de `/api/dividas` responde 401 com "Token não fornecido ou inválido."
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/debtService.test.js` › "debtService" › "retorna erro ao editar dívida inexistente"; `Codigo/Pulso/api/tests/integration/authIsolation.test.js` › "Isolamento entre usuários (TST-01)" › "dívidas: delete de recurso de outro usuário responde 404 sem efeitos"; "Autenticação das rotas (TST-01)" › "get /api/dividas sem token responde 401", "delete /api/dividas/:id com token inválido responde 401" (PULSO-TASK-226)
