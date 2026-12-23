# Spec BDD — Recorrência e geração automática

## Feature: Séries recorrentes, geração diária de filhas e exclusão com preservação de histórico

### Scenario 1: Criar transação recorrente mensal
Given o modal "Nova Transação" com "Repetir automaticamente" marcado, frequência "Mensal" e "Até quando" = "Data específica" 31/12/2026
When o usuário salva
Then o front envia `recorrente=true` e `regraRecorrencia="FREQ=MONTHLY;INTERVAL=1;UNTIL=20261231T235959Z"`
And a API grava a mãe com `recorrente=true` (data futura permitida) e responde `201`
And o toast exibe "Transação recorrente criada! Ela será gerada automaticamente 🔄"
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/transactionRecurrence.test.js` › "adiciona UNTIL quando fim é por data", "cria RRULE por frequência com fallback mensal" (⚠️ parcial: criação no service com data futura sem teste)

### Scenario 2: Job diário gera a filha do dia
Given uma mãe `FREQ=MONTHLY` de um mês anterior cuja data base tem o mesmo dia do mês de hoje e com a tag "tag-1"
And não existe filha dessa mãe com data de hoje
When o job `runRecurringTransactions` executa
Then é criada uma filha com os dados da mãe (incluindo `recursoDestino` em transferências), `data` = início de hoje, `recorrente=false` e `paiId` = mãe
And a tag "tag-1" é vinculada à filha
And para `FREQ=WEEKLY` a filha só é criada no mesmo dia da semana (respeitando `INTERVAL`); para `FREQ=YEARLY`, no mesmo dia e mês
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/recurringTransactions.test.js` › "cria transação filha para ocorrência do dia", "cria filha para FREQ=WEEKLY no mesmo dia da semana", "ignora FREQ=WEEKLY quando dia da semana não coincide", "cria filha para FREQ=YEARLY na mesma data"

### Scenario 3: Job não duplica nem passa do fim da série
Given uma mãe cuja filha de hoje já existe, ou cuja regra tem `UNTIL` anterior a hoje, ou cuja regra é ausente/desconhecida (ex.: `FREQ=DAILY`)
When o job executa
Then nenhuma filha é criada
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/recurringTransactions.test.js` › "não cria filha quando já existe transação do dia", "ignora ocorrência quando regra UNTIL já passou", "ignora regra desconhecida ou ausente"

### Scenario 2b: Série mensal nos dias 29 a 31
Given uma mãe `FREQ=MONTHLY` com data base em 31/01/2026
When o job executa em 28/02/2026 (ou em 30/04/2026)
Then a filha do mês é criada no último dia do mês (28/02, 30/04; 29/02 em ano bissexto)
And em meses de 31 dias a ocorrência continua no dia 31 (nada é criado no dia 30)
And uma série `FREQ=YEARLY` de 29/02 cai em 28/02 nos anos não bissextos
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/recurringTransactions.test.js` › "MONTHLY nos dias 29 a 31 (BUG-08)" (PULSO-TASK-188)

### Scenario 3b: Mãe com data futura não duplica a ocorrência
Given uma mãe recorrente criada com data futura (ou com data de hoje)
When o job executa no dia da própria mãe ou antes dele
Then nenhuma filha é criada, pois a mãe já é o lançamento daquela data
And a primeira filha só é gerada no período seguinte ao da mãe
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/recurringTransactions.test.js` › "não cria filha no dia da própria mãe (mãe futura que chegou ou criada hoje) (BUG-05)", "não cria filha antes da data de uma mãe futura" (PULSO-TASK-185)

### Scenario 4: Excluir só esta ocorrência
Given uma transação recorrente (mãe ou filha) exibida na lista
When o usuário escolhe "Excluir só esta" no modal de exclusão
Then o front envia `DELETE /api/transacoes/:id?excluirFuturas=false`
And apenas aquela transação é removida (`204`) e o toast exibe "Transação excluída"
And se for a mãe e já houver filha gerada, a filha mais antiga vira a nova mãe (`recorrente=true`, mesma regra, `paiId=null`) e as demais filhas passam a apontar para ela, então a série continua
And se for a mãe sem nenhuma filha gerada, a série é encerrada — o modal avisa isso antes da confirmação
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` › "\"só esta\" na mãe promove a próxima ocorrência a mãe (BUG-06)", "\"só esta\" na mãe sem filhas geradas apenas exclui a mãe", "\"só esta\" em filha exclui apenas a filha"; `Codigo/Pulso/web/tests/unit/utils/confirmDeleteMessages.test.js` › "avisa na mãe recorrente que \"só esta\" pode encerrar a série (BUG-06)" (PULSO-TASK-186)

### Scenario 4b: `excluirFuturas=false` na query não apaga a série
Given a mãe de uma série com filhas geradas
When o front envia `DELETE /api/transacoes/:id?excluirFuturas=false`
Then o service recebe `excluirFuturas` como o booleano `false` (e não a string `'false'`)
And apenas a mãe é excluída, com a próxima ocorrência promovida a mãe
- **Evidência:** `Codigo/Pulso/api/tests/unit/middlewares/validateMiddleware.test.js` › "entrega booleanos convertidos (string \"false\" vira false)"; `Codigo/Pulso/api/tests/unit/controllers/transactionController.test.js` › "transactionController.excluirTransacao (PULSO-TASK-231)" (antes, no Express 5, a string `'false'` era tratada como verdadeira e apagava a série)

### Scenario 5: Excluir esta e futuras a partir de uma filha
Given uma série mensal iniciada em 01/01/2026 e uma filha de 15/03/2026 selecionada
When o usuário escolhe "Excluir esta e futuras" (front envia `excluirFuturas=true` e `dataCorte` = data da filha)
Then as filhas com data ≥ 15/03/2026 são removidas e as anteriores são preservadas
And a mãe recebe `UNTIL=20260314` na regra e `recorrente=false`
And o toast exibe "Recorrência encerrada. O histórico anterior foi mantido."
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` › "encerra série a partir da data da filha quando excluirFuturas"; `Codigo/Pulso/web/tests/unit/services/transactionService.test.js` › "cria, atualiza e exclui transação"

### Scenario 6: Excluir esta e futuras na mãe
Given a mãe de uma série selecionada
When o usuário escolhe "Excluir esta e futuras"
Then a mãe e as filhas com data ≥ data da mãe são removidas na mesma transação de banco (a série inteira)
And o toast exibe "Série recorrente excluída."
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` › "exclui a mãe e as filhas futuras quando excluirFuturas na mãe (BUG-06)" (PULSO-TASK-186; antes a mãe permanecia como transação comum)

### Scenario 7: Recorrente sem regra
Given um usuário autenticado
When ele envia `POST /api/transacoes` com `recorrente=true` e sem `regraRecorrencia`
Then a API responde `400` "Regra de recorrência é obrigatória para transações recorrentes"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` › "rejeita recorrente sem regra"

### Scenario 8: Excluir série de outro usuário ou inexistente
Given uma transação recorrente que não pertence ao usuário (ou não existe)
When ele envia `DELETE /api/transacoes/:id?excluirFuturas=true`
Then a API responde `404` "Transação não encontrada"
And se a mãe de uma filha não for encontrada para o usuário, responde `404` "Transação recorrente não encontrada"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` › "rejeita excluir quando transação não existe" (⚠️ parcial: caso "mãe não encontrada" sem teste)
