# Spec BDD — Alertas de vencimento e limpeza

## Feature: Notificações `DIVIDA_COBRANCA` e retenção de dívidas quitadas

### Scenario 1: Alertar dívidas que vencem em 7, 2 ou 0 dias
Given hoje é 10/01/2026
And dívidas abertas com saldo e prazo em 10/01 (0 dias), 12/01 (2 dias) e 17/01 (7 dias)
When o job de alertas executa `verificarDividasENotificar`
Then é criada uma notificação `DIVIDA_COBRANCA` para o dono de cada dívida, com título "Vencimento de dívida"
And a mensagem segue "A dívida com {pessoa} vence {hoje | em N dias}. Saldo restante: R$ X" com o saldo restante (não o valor original)
And `linkAcao` = "/debts" e os metadados trazem `dividaId`, `dataAlerta` e `diasRestantes`
And o retorno é `{ criadas: 3, verificadas: 4 }` (a quarta dívida tinha saldo zero)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/debtAlertService.test.js` › "debtAlertService" › "notifica dívidas que vencem em 7, 2 ou 0 dias com saldo restante"

### Scenario 2: Ignorar dívida sem saldo restante
Given uma dívida aberta com prazo hoje, mas totalmente paga
When o job de alertas executa
Then nenhuma notificação é criada para ela
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/debtAlertService.test.js` › "debtAlertService" › "notifica dívidas que vencem em 7, 2 ou 0 dias com saldo restante" (dívida `d4`)

### Scenario 3: Não duplicar alerta no mesmo dia
Given já existe notificação `DIVIDA_COBRANCA` com o mesmo `dividaId` e `dataAlerta`
When o job de alertas executa novamente
Then nenhuma notificação nova é criada e o retorno é `{ criadas: 0, verificadas: 1 }`
And a checagem de duplicidade retorna null quando faltam `dividaId` ou `dataAlerta` nos metadados
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/debtAlertService.test.js` › "debtAlertService" › "não conta notificação duplicada"; `Codigo/Pulso/api/tests/unit/services/notificationService.test.js` › "notificationService" › "verifica duplicidade de dívida apenas com metadados completos"

### Scenario 4: Não alertar fora da janela, sem prazo ou quitada
Given uma dívida aberta com prazo daqui a 5 dias
And uma dívida sem prazo e uma dívida quitada
When o job de alertas executa
Then nenhuma delas gera notificação (a consulta só traz abertas com prazo e os dias precisam estar em [7, 2, 0])
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 5: Execução agendada e via fila
Given o catálogo de jobs da API
When chega 08:00 BRT (ou o endpoint `/api/cron/daily` é chamado)
Then o job `debt-alert` é despachado e retorna o resultado de `verificarDividasENotificar`
And com broker ativo a mensagem é publicada e consumida uma única vez
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/debtAlertJob.test.js` › "debtAlertJob" › "executa alertas de dívidas"; `Codigo/Pulso/api/tests/integration/jobs-queue.test.js` › "jobs via fila (broker mockado)"

### Scenario 6: Limpeza automática de quitadas com mais de 180 dias
Given dívidas quitadas com `dataQuitacao` anterior a 180 dias atrás
When o job `debt-cleanup` executa (diário 02:00 BRT ou via `/api/cron/daily`)
Then essas dívidas são removidas e o job retorna `{ removidas: N }`, registrando a quantidade no log
And dívidas abertas ou quitadas há menos de 180 dias permanecem
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/debtCleanupJob.test.js` › "debtCleanupJob" › "remove dívidas antigas quitadas" (⚠️ parcial: o critério de data no repository não é testado)

### Scenario 7: Bloquear exclusão manual de dívida quitada
Given uma dívida quitada do usuário
When ele envia `DELETE /api/dividas/:id`
Then a API responde 400 com "Não é possível deletar uma dívida quitada. A limpeza é automática após 180 dias"
And a dívida não é excluída
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/debtService.test.js` › "debtService" › "bloqueia exclusão de dívida quitada" (verifica status, não o texto)
