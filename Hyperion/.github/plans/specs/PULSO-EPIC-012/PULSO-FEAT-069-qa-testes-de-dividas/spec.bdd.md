# Spec BDD — QA — testes de dívidas

## Feature: Regressão automatizada do módulo de dívidas

### Scenario 1: Regras do service de dívidas na API
Given o `debtRepository` mockado e a data fixa em 10/01/2026
When a suíte do `debtService` executa
Then ela garante criação com payload normalizado, rejeição de data futura e de prazo no mesmo dia, edição parcial, 404 para dívida inexistente, listagem paginada e resumo por saldo restante
And garante pagamento parcial sem quitar, quitação pelo saldo restante, bloqueio de quitar dívida quitada, bloqueio de excluir quitada, exclusão de aberta e reabertura ao excluir o último pagamento
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/debtService.test.js` › "debtService"

### Scenario 2: Alertas de vencimento
Given dívidas com prazo em 0, 2 e 7 dias e uma totalmente paga
When a suíte do `debtAlertService` executa
Then ela garante 3 notificações com "Saldo restante:" no texto, o skip da dívida sem saldo e que alerta duplicado não é contado
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/debtAlertService.test.js` › "debtAlertService"; `Codigo/Pulso/api/tests/unit/services/notificationService.test.js` › "notificationService" › "verifica duplicidade de dívida apenas com metadados completos"

### Scenario 3: Mapeamento e saldo do DTO
Given entidades de dívida com e sem pagamentos e campos opcionais ausentes, nas direções reais `ME_DEVEM` e `EU_DEVO`
When `mapDivida` é aplicado
Then a suíte garante valores com 2 casas, campos nulos, nome capitalizado, saldo parcial (`valorPago`/`valorRestante`) e `quantidadePagamentos`
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/debtMapper.test.js` › "debtMapper"

### Scenario 4: Jobs de alerta e limpeza
Given os jobs com dependências mockadas
When `runDebtAlertJob` e `runDebtCleanupJob` executam
Then a suíte garante o repasse do resultado dos alertas e a chamada de `excluirQuitadasAntigas(180)` retornando `{ removidas }`
And o teste de integração da fila garante execução local sem broker e consumo único por mensagem com broker
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/debtAlertJob.test.js` › "debtAlertJob"; `Codigo/Pulso/api/tests/unit/jobs/debtCleanupJob.test.js` › "debtCleanupJob"; `Codigo/Pulso/api/tests/integration/jobs-queue.test.js` › "jobs via fila (broker mockado)"

### Scenario 5: Utilitários de saldo, badge e filtros no web
Given a data fixa em 15/06/2026 para os badges
When as suítes de utils do web executam
Then garantem arredondamento e saldo com pagamentos parciais (incluindo quitação manual sem pagamentos)
And garantem os rótulos "Quitada em", "Sem prazo definido", "Vencida há 1 dia", "Vence hoje", "Vence em N dias" e o texto-resumo por direção
And garantem filtros padrão, comparação de filtros e o payload por aba (Quitadas sem status; abas ativas com `quitada=false` e `direcao`)
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/debtBalanceUtils.test.js` › "debtBalanceUtils"; `Codigo/Pulso/web/tests/unit/utils/debtStatusUtils.test.js` › "debtStatusUtils"; `Codigo/Pulso/web/tests/unit/utils/debtFilters.test.js` › "debtFilters"

### Scenario 6: Client HTTP e texto do histórico
Given o módulo `api` mockado
When as suítes do client e do modal de detalhes executam
Then garantem a montagem da query string, a leitura dos headers de paginação com fallback e as URLs/métodos de resumo, criar, editar, pagar, quitar, reabrir, excluir pagamento e excluir dívida
And garantem os textos "Daniel pagou R$ 30,00" e "Você pagou R$ 40,00 para Ana"
- **Evidência:** `Codigo/Pulso/web/tests/unit/services/debtService.test.js` › "services/debtService"; `Codigo/Pulso/web/tests/unit/components/debtDetailsModal.test.js` › "getPaymentHistoryText"

### Scenario 7: Segurança, rotas HTTP e reabertura manual
Given o módulo de dívidas entregue
When se procura teste de 401 sem token, 404 para dívida/pagamento de outro usuário, validação Zod das rotas, `PATCH /reabrir`, pagamento acima do saldo ou com data futura
Then não há teste automatizado que cubra esses comportamentos
- **Evidência:** ⚠️ Lacuna: sem teste automatizado
