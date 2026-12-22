# Spec BDD — Transferências entre recursos

## Feature: Tipo `TRANSFERENCIA` com recurso de origem e destino (RF-140)

### Scenario 1: Registrar transferência Dinheiro → Poupança
Given um usuário autenticado
When ele envia `POST /api/transacoes` com `tipo=TRANSFERENCIA`, `recurso=DINHEIRO`, `recursoDestino=POUPANCA`, `valor=200` e data passada
Then a transação é gravada com `categoriaId=null` e `recursoDestino=POUPANCA`, sem consultar categoria
And é criada a notificação `TRANSFERENCIA_REGISTRADA` com título "Transferência registrada" e mensagem "<descrição ou Dinheiro → Poupança>: R$ 200,00"
And a API responde `201` com o DTO contendo `recursoDestino`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` › "cria transferência entre recursos sem categoria (RF-140)"; `Codigo/Pulso/api/tests/unit/utils/transactionMapper.test.js` › "mapTransacao mapeia transferência sem categoria com recurso de destino (RF-140)"

### Scenario 2: Resumo ignora transferências
Given um período com RECEITA de 100,00, DESPESA de 40,00 e TRANSFERENCIA de 500,00
When o usuário consulta `GET /api/transacoes/resumo`
Then `receitas.total="100.00"`, `despesas.total="40.00"` e `saldo="60.00"` (a transferência não entra)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` › "resumo ignora transferências (RF-140)"

### Scenario 3: Saldo por recurso move o valor entre origem e destino
Given uma transferência de 200,00 de DINHEIRO para POUPANCA
When o saldo acumulado por recurso é calculado (resumo em modo `conta`/`carteira`)
Then DINHEIRO é debitado em 200,00 e POUPANCA é creditada em 200,00
- **Evidência:** ⚠️ Lacuna: sem teste automatizado de `calcularSaldosPorRecurso` com TRANSFERENCIA

### Scenario 4: Converter despesa em transferência e vice-versa
Given uma DESPESA existente com categoria "c1"
When o usuário envia `PATCH` com `tipo=TRANSFERENCIA` e `recursoDestino=POUPANCA`
Then a atualização grava `categoriaId=null` sem validar categoria
And ao editar uma TRANSFERENCIA para `tipo=DESPESA` com `categoriaId`, a atualização grava `recursoDestino=null`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` › "edita transação para transferência e limpa a categoria", "edita transferência de volta para despesa e limpa o recurso de destino"

### Scenario 5: Formulário de transferência
Given o modal de transação aberto
When o usuário clica no toggle "Transferência"
Then o select de categoria é substituído por "Recurso de destino" e a categoria/destino anteriores são limpos
And as opções de origem e destino excluem o recurso já escolhido no outro select
And sem destino selecionado o envio é bloqueado com erro de campo obrigatório
- **Evidência:** ⚠️ Lacuna: sem teste automatizado do `TransactionFormModal`

### Scenario 6: Origem igual ao destino
Given um usuário autenticado
When ele envia uma transferência com `recurso=DINHEIRO` e `recursoDestino=DINHEIRO`
Then a API responde `400` "Recurso de destino deve ser diferente do recurso de origem" (Zod e service)
And sem `recursoDestino` responde `400` "Recurso de destino é obrigatório para transferências"
And no front `validarTransferencia` retorna a mesma mensagem e o envio não ocorre
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` › "rejeita transferência com recurso de destino igual ao de origem"; `Codigo/Pulso/web/tests/unit/utils/transactionValidation.test.js` › "retorna erro quando origem e destino são iguais" (⚠️ mensagem de destino ausente sem teste)

### Scenario 7: Transferência não passa pela regra de vale × categoria
Given uma transferência com `recurso=VT`
When ela é validada
Then a regra recurso × categoria não é aplicada (não há categoria)
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/recursoCategoriaRules.test.js` › "não valida transferências (RF-140, sem categoria)"

### Scenario 8: Transferência recorrente gera filhas com destino
Given uma transferência recorrente mensal de `DINHEIRO` para `POUPANCA`
When o job `runRecurringTransactions` gera a ocorrência do período
Then a filha é criada com `tipo=TRANSFERENCIA`, `recurso=DINHEIRO` e `recursoDestino=POUPANCA` (sem categoria)
And o saldo sai da origem e entra no destino
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/recurringTransactions.test.js` › "copia recursoDestino nas filhas de transferência recorrente (BUG-04)" (PULSO-TASK-184)
