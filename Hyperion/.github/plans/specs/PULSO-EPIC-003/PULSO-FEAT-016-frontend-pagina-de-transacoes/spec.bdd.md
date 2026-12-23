# Spec BDD — Frontend — página de transações

## Feature: Tela `/transactions` com resumo, filtros, lista paginada e modais

### Scenario 1: Carregar a página com o mês atual
Given um usuário autenticado
When ele acessa `/transactions`
Then o front chama em paralelo `GET /transacoes` (com `pagina=1&limite=10` e o período do mês atual) e `GET /transacoes/resumo` com os mesmos filtros
And a lista mostra as transações agrupadas por data e a paginação aparece apenas quando há mais de uma página (totais lidos dos headers `x-total-*`)
- **Evidência:** `Codigo/Pulso/web/tests/unit/services/transactionService.test.js` › "monta query de busca e usa headers para paginação"; `Codigo/Pulso/web/tests/unit/utils/transactionFilters.test.js` › "gera filtros padrão com período do mês atual" (⚠️ parcial: a página em si sem teste)

### Scenario 2: Estados de carregamento, vazio e erro
Given a página aberta
When os dados ainda estão carregando na primeira carga
Then a lista exibe "Carregando transações..." e os cards de resumo exibem spinners
And quando não há resultados exibe "Nenhuma transação encontrada" / "Comece registrando uma!"
And quando a API falha exibe toast com a mensagem da API ou "Erro ao carregar transações"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado de `TransactionsPage`/`TransactionList`

### Scenario 3: Filtros pendentes e ativos
Given os filtros padrão ativos
When o usuário altera tipo, recurso, categoria, período ou busca
Then nada é recarregado e o botão passa a "Filtrar"
And ao clicar "Filtrar" os filtros são aplicados, a página volta para 1 e lista e resumo são recarregados
And com filtros ativos diferentes do padrão o botão vira "Limpar filtros" e restaura o padrão
And `TODOS` não é enviado na query; categoria com prefixo `nome:` vira `categoriaNome`
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/transactionFilters.test.js` › "compara filtros e identifica padrão", "constrói filtros para API convertendo datas"; `Codigo/Pulso/web/tests/unit/services/transactionService.test.js` › "ignora filtros TODOS e usa fallback de paginação" (⚠️ parcial: interação do botão sem teste)

### Scenario 4: Cards de resumo conforme o modo
Given um resumo retornado pela API
When `modo` é `fluxo`
Then os cards mostram "Saldo do período" (receitas − despesas), "Receitas" e "Despesas" com a quantidade de lançamentos
And quando `modo` é `beneficio` os rótulos passam a "Recargas no período"/"Gastos no período" e o saldo indica "inclui R$ … do período anterior" quando há saldo inicial
- **Evidência:** ⚠️ Lacuna: sem teste automatizado de `TransactionSummaryCards`

### Scenario 5: Criar e editar pelo modal
Given o usuário clica "Nova Transação" (ou no lápis de uma transação)
When ele preenche valor, data, recurso e categoria (ou destino, em transferência) e salva
Then tags digitadas que não existem são criadas antes (`POST /tags`) e o front envia `POST /transacoes` ou `PATCH /transacoes/:id`
And o toast exibe "Transação criada com sucesso! 💜" ou "Transação atualizada com sucesso!" e lista, resumo e opções são recarregados
And sem valor, data, recurso ou categoria o modal marca os campos obrigatórios e não envia
And o checkbox "Repetir automaticamente" só aparece na criação; na edição de uma transação de série o modal mostra o aviso "A recorrência não pode ser alterada na edição" e não envia `recorrente`/`regraRecorrencia`
- **Evidência:** `Codigo/Pulso/web/tests/unit/services/transactionService.test.js` › "cria, atualiza e exclui transação"; `Codigo/Pulso/web/tests/unit/components/transactionFormModal.test.jsx` › "mostra \"Repetir automaticamente\" na criação", "não mostra o checkbox de recorrência na edição e avisa quando é série" (PULSO-TASK-187) (⚠️ parcial: validação do modal sem teste)

### Scenario 6: Excluir pelo modal de confirmação
Given uma transação não recorrente
When o usuário clica na lixeira e confirma
Then o front envia `DELETE /transacoes/:id?excluirFuturas=false`, exibe "Transação excluída" e recarrega os dados
And para transação recorrente o modal oferece "Excluir só esta" e "Excluir esta e futuras" com a mensagem de que o histórico anterior será mantido
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/confirmDeleteMessages.test.js` › "gera mensagens específicas com nome interpolado"; `Codigo/Pulso/web/tests/unit/services/transactionService.test.js` › "cria, atualiza e exclui transação" (⚠️ parcial: modal sem teste)

### Scenario 7: Erro da API ao salvar
Given o modal de criação preenchido e válido no cliente
When a API responde `400` com mensagem (ex.: "Transação não pode ter data futura")
Then o toast exibe a mensagem da API (ou "Erro ao salvar transação") e o modal permanece aberto
- **Evidência:** ⚠️ Lacuna: sem teste automatizado do tratamento de erro em `TransactionsPage`
