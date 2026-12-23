# Spec BDD — Calendário financeiro — visão mês e dia

## Feature: Agregação mensal e diária para o calendário financeiro

### Scenario 1: Visão do mês com resumo e marcadores
Given um usuário autenticado com transações e lembretes em janeiro/2026
When chama `GET /api/calendario/mes?mes=2026-01`
Then a API responde `200` com `mes: "2026-01"` e `resumo` com `receitasTotal`, `despesasTotal`, `saldo` e `totalTransacoes` (excluindo o ajuste de saldo de importação)
And `dias` traz, por chave `YYYY-MM-DD`, somas de receitas/despesas, número de lembretes e as flags `temReceita`, `temDespesa`, `temLembrete`
And `proximosVencimentos` traz até 10 lembretes não pagos ordenados por vencimento, com `diasAteVencimento`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/calendarService.test.js` › "monta visão mensal com resumo e marcadores"

### Scenario 1b: Só lembretes futuros por padrão (RN-100)
Given hoje é 15/01/2026 no fuso do app e o usuário tem lembretes em 10/01 (vencido, não pago), 15/01 (não pago), 20/01 (pago) e 25/01 (não pago)
When chama `GET /api/calendario/mes?mes=2026-01` sem `incluirHistorico`
Then só os dias 15/01 e 25/01 recebem `temLembrete`
And `proximosVencimentos` busca lembretes não pagos com vencimento a partir de 15/01 00:00 em SP
And `GET /api/calendario/dia?data=2026-01-10` não lista o lembrete vencido
When chama as mesmas rotas com `incluirHistorico=true` (string ou boolean)
Then os lembretes vencidos e pagos também aparecem nos marcadores, no detalhe do dia e em `proximosVencimentos` (não pagos vencidos)
And `incluirHistorico=false` ou ausente mantém o filtro padrão
And na tela do calendário o toggle "Mostrar vencidos e pagos" (desligado por padrão) envia `incluirHistorico=true` nas duas chamadas
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/calendarService.test.js` › "marcadores do mês ignoram lembretes vencidos e pagos", "próximos vencimentos partem de hoje no fuso do app", "incluirHistorico=%p mostra vencidos e pagos", "incluirHistorico='false' mantém o filtro padrão", "detalhe do dia esconde lembrete vencido por padrão e mostra com o histórico"; `Codigo/Pulso/api/tests/unit/schemas/reminderSchemas.test.js` › "preserva incluirHistorico=%p na visão do mês e no dia"; `Codigo/Pulso/web/tests/unit/pages/calendarPage.test.jsx` › "carrega só lembretes futuros por padrão e o toggle inclui vencidos e pagos"; `Codigo/Pulso/web/tests/unit/services/calendarService.test.js` › "envia incluirHistorico só quando pedido (RN-100, PULSO-TASK-192)"

### Scenario 2: Variação em relação ao mês anterior
Given resumos do mês atual e do anterior
When a visão do mês é montada
Then cada variação é `{ tipo: "igual" }` se os valores são iguais, `{ tipo: "sem_base" }` se ambos zero, `{ tipo: "valor_novo", valor }` se o anterior era zero, ou `{ tipo: "percentual", valor }` com uma casa decimal
And `variacaoTransacoes` usa `{ tipo: "contagem", valor: diferença }`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado dos tipos de variação

### Scenario 3: Recebimentos fixos no calendário
Given um usuário com salário/VA/VR/VT configurados conforme o regime (CLT, PJ, pessoa física)
When a visão do mês ou do dia é montada
Then os dias de recebimento recebem `temRecebimentoFixo` e a lista `recebimentosFixos`, com o dia limitado ao último dia do mês
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/fixedIncomeUtils.test.js` › "obterRecebimentosFixosConfig inclui salário, VA/VR e VT para CLT", "recebimentosFixosNoDia considera clamp do fim do mês", "aplicarMarcadoresRecebimentoFixo cria marcador e deduplica tipos"

### Scenario 4: Transferências não são despesa
Given uma transação do tipo `TRANSFERENCIA` no dia
When a visão do mês ou o detalhe do dia é montado
Then o dia não recebe `temDespesa` e os totais do dia ficam `{ receitas: 0, despesas: 0, saldo: 0 }`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/calendarService.test.js` › "não conta transferências como despesa nos marcadores do mês (RF-140)", "não conta transferência como despesa no detalhe do dia (RF-140)"

### Scenario 5: Detalhe do dia
Given um usuário com uma receita de 120 e um lembrete em 10/01/2026
When chama `GET /api/calendario/dia?data=2026-01-10`
Then a API responde `200` com `data: "2026-01-10"`, `transacoes` mapeadas (com categoria e tags), `lembretes` com `diasAteVencimento`, `totais: { receitas: 120, despesas: 0, saldo: 120 }` e `recebimentosFixos` do dia
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/calendarService.test.js` › "retorna detalhe do dia com totais"

### Scenario 5b: Dias do calendário no fuso do app (BUG-21)
Given o servidor roda em UTC e o app usa America/Sao_Paulo
When chama `GET /api/calendario/dia?data=2026-01-10`
Then transações e lembretes são buscados de 10/01 00:00 a 10/01 23:59:59.999 em SP (e não do dia anterior)
When chama `GET /api/calendario/mes?mes=2026-01` com uma despesa às 22:00 de 31/01 em SP (01/02 01:00 UTC)
Then os marcadores cobrem o mês civil de janeiro em SP e a despesa aparece na chave `2026-01-31`
And sem `?mes=` o mês padrão é o mês corrente em SP
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/calendarService.test.js` › "detalhe do dia busca o dia civil do app, não o anterior", "marca transação da noite de 31/01 no dia 31, dentro do mês de janeiro", "sem ?mes= usa o mês corrente no fuso do app"; `Codigo/Pulso/api/tests/unit/utils/dateTimezone.test.js` › "retorna o mês civil no fuso do app independentemente do fuso do servidor"

### Scenario 5c: Resumo do mês no fuso do app (BUG-21, PULSO-TASK-235)
Given o servidor roda em UTC e agora são 23:30 de 31/03/2026 em SP (01/04 02:30 UTC)
When chama `GET /api/calendario/mes` sem `?mes=`
Then a visão é de `mes: "2026-03"`
And o `resumo` soma as transações de 01/03 00:00 a 31/03 23:59:59.999 em SP
And o resumo do mês anterior (base das variações) cobre fevereiro em SP
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/calendarService.test.js` › "resumo do mês e do mês anterior usam os limites do mês no fuso do app (PULSO-TASK-235)"

### Scenario 6: Importação do Google ao abrir o mês
Given um usuário com o Google Agenda conectado
When chama `GET /api/calendario/mes`
Then a API executa `importarAlteracoesDoGoogle` antes de montar a visão
And, se a importação falhar, a visão do mês é retornada normalmente
- **Evidência:** ⚠️ Lacuna: sem teste do `calendarController.obterMes`

### Scenario 7: Parâmetros inválidos
Given um usuário autenticado
When chama `GET /api/calendario/mes?mes=01-2026` ou `GET /api/calendario/dia?data=10-01-2026`
Then a validação de rota responde `400` "Use o formato YYYY-MM" / "Use o formato YYYY-MM-DD"
And o service também rejeita data fora do formato com `400` "Formato de data inválido. Use YYYY-MM-DD"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/calendarService.test.js` › "rejeita data inválida no detalhe do dia"; `Codigo/Pulso/api/tests/unit/utils/monthUtils.test.js` › "mesReferenciaFromQuery lança AppError para formato inválido"

### Scenario 8: Isolamento por usuário e autenticação (segurança)
Given dois usuários com dados financeiros
When um deles chama `/api/calendario/mes` ou `/api/calendario/dia`
Then todas as consultas (transações, lembretes, configuração) filtram por `usuarioId` do token
And sem access token válido a API responde `401`
- **Evidência:** `Codigo/Pulso/api/tests/unit/middlewares/authMiddleware.test.js` › "rejeita quando header não existe" (⚠️ Lacuna: isolamento por usuário nas consultas do calendário sem teste dedicado)
