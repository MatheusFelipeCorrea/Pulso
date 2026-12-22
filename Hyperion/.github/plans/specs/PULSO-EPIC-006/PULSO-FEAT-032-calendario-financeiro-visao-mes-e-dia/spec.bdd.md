# Spec BDD — Calendário financeiro — visão mês e dia

## Feature: Agregação mensal e diária para o calendário financeiro

### Scenario 1: Visão do mês com resumo e marcadores
Given um usuário autenticado com transações e lembretes em janeiro/2026
When chama `GET /api/calendario/mes?mes=2026-01`
Then a API responde `200` com `mes: "2026-01"` e `resumo` com `receitasTotal`, `despesasTotal`, `saldo` e `totalTransacoes` (excluindo o ajuste de saldo de importação)
And `dias` traz, por chave `YYYY-MM-DD`, somas de receitas/despesas, número de lembretes e as flags `temReceita`, `temDespesa`, `temLembrete`
And `proximosVencimentos` traz até 10 lembretes não pagos ordenados por vencimento, com `diasAteVencimento`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/calendarService.test.js` › "monta visão mensal com resumo e marcadores"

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
