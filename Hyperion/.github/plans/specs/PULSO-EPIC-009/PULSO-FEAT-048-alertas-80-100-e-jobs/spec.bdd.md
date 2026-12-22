# Spec BDD — Alertas 80%/100% e jobs

## Feature: Notificações de orçamento com deduplicação e disparo periódico

### Scenario 1: Alertas de 80% e de estouro no mês corrente
Given o usuário tem limite de R$ 100 em "Mercado" (gasto R$ 100) e em "Lazer" (gasto R$ 80) no mês atual
And não existem notificações anteriores dessas categorias no mês
When `verificarLimitesENotificar` roda
Then é criada `ORCAMENTO_ESTOURADO` "Orçamento de Mercado estourou!" e `ALERTA_ORCAMENTO` "Orçamento de Lazer atingiu 80%"
And a mensagem é "Você gastou R$ X de R$ Y planejados." com `linkAcao: '/budget'`
And o resultado é `{ criadas: 2, usuariosVerificados: 1 }`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "budgetService" › "verifica limites e cria notificações"

### Scenario 2: Sem alerta repetido no mesmo mês
Given já existe notificação do mesmo `tipo` com os mesmos `categoriaId` e `mesReferencia` (entre as 200 mais recentes desse tipo)
When a verificação roda de novo
Then nenhuma notificação é criada e `criadas=0`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "não cria notificação duplicada ao verificar limites"; `Codigo/Pulso/api/tests/unit/services/notificationService.test.js` › "verifica duplicidade de orçamento apenas com metadados completos"

### Scenario 3: Usuário sem orçamento ou categoria sem limite (RN-060)
Given um usuário sem nenhum orçamento no mês
When `verificarLimitesUsuarioENotificar` roda para ele
Then retorna `{ criadas: 0, skipped: true }` sem calcular status
And categorias sem limite nunca entram no laço de alertas (só `status.categorias`, que tem limite)
- **Evidência:** ⚠️ Lacuna: o atalho `skipped: true` não tem teste

### Scenario 4: Percentual abaixo de 80% não notifica
Given uma categoria com 79% do limite usado
When a verificação roda
Then nenhuma notificação é criada para ela
- **Evidência:** ⚠️ Lacuna: sem teste específico para o limite inferior

### Scenario 5: Job agendado e endpoints de cron
Given o servidor rodando fora de `NODE_ENV=test`
When o agendador inicia
Then o job `budget-alert` roda a cada 20 minutos (`*/20 * * * *`) via fila ou localmente
And `/api/cron` tick e daily também disparam `BUDGET_ALERT`
And o job registra no log quantas notificações criou e quantos usuários verificou
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/budgetAlertJob.test.js` › "budgetAlertJob" › "executa job e retorna resultado"; `Codigo/Pulso/api/tests/unit/jobs/registry.test.js` › "mantém os horários atuais dos agendadores" (⚠️ Lacuna: `cronController` sem teste)

### Scenario 6: Sync sob demanda do usuário
Given o usuário autenticado abre o app (layout principal) e não houve sync nos últimos 20 min da sessão
When o web chama `POST /api/sync`
Then `syncPendingJobsForUser` executa `verificarLimitesUsuarioENotificar` para o mês atual
And falhas são silenciosas no web (não bloqueiam a UX)
- **Evidência:** ⚠️ Lacuna: `userSyncService`, `syncController` e `useUserSync` sem teste

### Scenario 7: Orçamento não bloqueia transação (RN-058)
Given uma categoria já estourada
When o usuário registra nova despesa nessa categoria
Then a transação é criada normalmente (o orçamento nunca bloqueia o registro)
And, sendo despesa do mês atual, criar ou editar a transação já executa `verificarLimitesUsuarioENotificar` e o alerta sai na hora (PRD-09)
And uma falha nessa verificação é só registrada em log e não impede o registro da transação
And receitas, transferências e despesas de outros meses não disparam a verificação (o job segue cobrindo o mês atual)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/transactionService.test.js` › "alerta de orçamento após a despesa (PRD-09)"

### Scenario 8: Fronteira de 80% e mensagens distintas (BUG-20)
Given uma categoria com limite R$ 2.500
When o gasto é R$ 1.999 (79,96%)
Then nenhum alerta é criado
And com gasto de R$ 2.000 (80%) é criado `ALERTA_ORCAMENTO` com a mensagem "Restam … no mês."
And com gasto de R$ 2.499,50 (99,98%) o tipo continua `ALERTA_ORCAMENTO`, não estouro
And com gasto acima do limite é criado `ORCAMENTO_ESTOURADO` com a mensagem "… ultrapassou em … o limite de …"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "fronteira dos alertas (BUG-20)"
