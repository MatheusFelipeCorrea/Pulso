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
- **Evidência:** ⚠️ Lacuna: sem teste automatizado do caminho `excluirFuturas=false` em transação recorrente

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
Then as filhas com data ≥ data de corte são removidas e a regra da mãe recebe `UNTIL` (dia anterior ao corte)
And a mãe **não** é excluída: permanece como transação comum (`recorrente=false`)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` › "encerra série recorrente preservando histórico quando excluirFuturas na mãe"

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
