# Spec BDD — Backend — agregação GET /dashboard

## Feature: Endpoint agregado do dashboard

### Scenario 1: Dashboard do mês corrente
Given um usuário autenticado com transações, metas e orçamento
When envia `GET /api/dashboard` sem query
Then `mesReferenciaFromQuery` usa o mês atual (`YYYY-MM`)
And a API responde `200` com `mes` igual ao mês atual
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/monthUtils.test.js` › "mesReferenciaFromQuery usa mês atual quando vazio"; `Codigo/Pulso/api/tests/unit/services/dashboardService.test.js` › "obterDashboard (PULSO-TASK-227)" › "monta o payload completo do mês informado (contrato)" (PULSO-TASK-227: `dashboardService` voltou à cobertura do `jest.config.js`; o controller não tem teste próprio)

### Scenario 2: Mês histórico
Given um usuário autenticado
When envia `GET /api/dashboard?mes=2026-03`
Then `resumoMes`, `receitasDespesas.serie`, `gastosPorCategoria`, `ultimasTransacoes` (até 25) e `alertasOrcamento` são calculados para março/2026
And a variação do saldo total compara o saldo do mês com o do mês anterior (`mesAnterior`)
And `saldoTotal.valor` e `recursos[]` são o saldo do mês consultado (RF-007): receitas − despesas (e transferências) de março/2026 por recurso, sem os ajustes de importação
And o saldo acumulado de todas as transações continua disponível em `saldoAcumulado` e `recursosAcumulados[]`
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/monthUtils.test.js` › "mesReferenciaFromQuery converte query válida", "mesAnterior retorna primeiro dia do mês anterior"; `Codigo/Pulso/api/tests/unit/services/dashboardService.test.js` › "saldo total e recursos refletem só o mês consultado", "a variação compara com o saldo do mês anterior", "mês sem transações mostra saldo zero", "mantém o acumulado em campos separados" (PULSO-TASK-219); "obterDashboard (PULSO-TASK-227)" › "consulta o mês informado e o mês anterior (histórico)", "agrupa a série por dia e arredonda receitas e despesas", "ordena gastos por categoria com percentual e usa "Outros" para categoria ausente", "lista como alerta só as categorias com 80% ou mais do limite usado" (PULSO-TASK-227)

### Scenario 2b: Soma dos recursos bate com o saldo do mês
Given um usuário com receitas e despesas em DINHEIRO, VA, VR e VT no mês consultado e configuração de VT
When envia `GET /api/dashboard?mes=2026-03`
Then a soma de `recursos[].saldo` (incluindo VT) é igual a `saldoTotal.valor`
And o card do Dashboard exibe o título "Saldo do mês" com a descrição "Receitas − despesas do mês consultado"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/dashboardService.test.js` › "a soma dos recursos (incluindo VT) bate com o saldo total"; `Codigo/Pulso/web/tests/unit/components/dashboardBalanceSection.test.jsx` › "rotula o saldo como do mês consultado" (PULSO-TASK-219)

### Scenario 3: Formato de mês inválido
Given um usuário autenticado
When envia `GET /api/dashboard?mes=2026/01`
Then a API responde `400` "Formato de mês inválido. Use YYYY-MM"
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/monthUtils.test.js` › "mesReferenciaFromQuery lança AppError para formato inválido"; `Codigo/Pulso/api/tests/unit/services/dashboardService.test.js` › "obterDashboard (PULSO-TASK-227)" › "rejeita mês em formato inválido com 400 antes de consultar o banco"

### Scenario 4: Contrato do payload
Given um usuário autenticado
When a agregação termina
Then o JSON contém `mes`, `saldoTotal { valor, variacao { tipo, valor } }`, `saldoAcumulado { valor, variacao }`, `resumoMes`, `recursos[] { tipo, saldo, sugestaoDiaria }` (DINHEIRO, VA, VR, VT), `recursosAcumulados[]`, `receitasDespesas { receitasTotal, despesasTotal, serie[] }`, `gastosPorCategoria[]`, `ultimasTransacoes[]`, `alertasOrcamento[]`, `metasAtivas[]` e `saudeFinanceira`
And `variacao.tipo` é `igual`, `sem_base`, `valor_novo` ou `percentual`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/dashboardService.test.js` › "obterDashboard (PULSO-TASK-227)" › "monta o payload completo do mês informado (contrato)" (PULSO-TASK-227; os quatro tipos de `variacao` não são exercitados um a um)

### Scenario 5: Exclusão de ajustes de importação e saldo de VT
Given transações de "ajuste de saldo" geradas por importação e configuração de VT
When a série diária e os gastos por categoria são calculados
Then os ajustes são excluídos via `whereExcluiAjusteSaldoImportacao`
And o saldo VT em `recursos` vem das transações de VT do mês consultado (PULSO-TASK-219)
And o saldo VT em `recursosAcumulados` vem de `transportService.obterSaldoVt` quando há configuração (falha é ignorada e mantém o saldo derivado das transações)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/dashboardService.test.js` › "obterDashboard (PULSO-TASK-227)" › "exclui o ajuste de saldo da importação da série e dos gastos por categoria", "usa o saldo de VT do módulo de transporte no acumulado quando configurado", "mantém o VT derivado das transações quando o transporte falha" (PULSO-TASK-227)

### Scenario 6: Não autenticado
Given uma request sem token ou com token expirado
When envia `GET /api/dashboard`
Then a API responde `401` ("Token não fornecido ou inválido." / "Token expirado.")
- **Evidência:** `Codigo/Pulso/api/tests/unit/middlewares/authMiddleware.test.js` › "rejeita quando header não existe", "rejeita token expirado"; `Codigo/Pulso/api/tests/integration/authIsolation.test.js` › "Autenticação das rotas (TST-01)" › "get /api/dashboard sem token responde 401", "get /api/dashboard com token inválido responde 401" (PULSO-TASK-226)

### Scenario 7: Isolamento por usuário (segurança)
Given dois usuários com dados financeiros
When o usuário A chama `GET /api/dashboard`
Then todas as consultas filtram por `req.user.id` (nenhum parâmetro de usuário é aceito na query)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/dashboardService.test.js` › "obterDashboard (PULSO-TASK-227)" › "todas as consultas são filtradas pelo usuário autenticado (isolamento)" (PULSO-TASK-227)

### Scenario 8: Mês corrente, limites e "hoje" no fuso do app (BUG-21, PULSO-TASK-235)
Given o servidor roda em UTC e agora são 23:30 de 31/03/2026 em SP (01/04 02:30 UTC)
When envia `GET /api/dashboard` sem `?mes=`
Then `mes` é `"2026-03"` e o resumo, o orçamento e o saldo de VT do módulo de transporte consultam março
And a série diária e os gastos por categoria filtram de 01/03 00:00 a 31/03 23:59:59.999 em SP
And uma transação às 23:30 de 31/03 em SP entra na série no dia `2026-03-31` (não em `2026-04-01`)
And a sugestão diária de VR divide o saldo pelos dias úteis restantes a partir de hoje em SP (só a terça 31/03)
And sem informação do cliente o fuso padrão é America/Sao_Paulo
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/dashboardService.test.js` › "fuso do app com servidor em UTC (PULSO-TASK-235, BUG-21)"; `Codigo/Pulso/api/tests/unit/utils/resourceBalanceUtils.test.js`; `Codigo/Pulso/api/tests/unit/utils/monthUtils.test.js` › "mesAtualString: 31/03 23:30 em SP (01/04 02:30 UTC) ainda é março"; `Codigo/Pulso/api/tests/unit/repositories/transactionRepository.test.js` › "com servidor em UTC, março vai de 01/03 00:00 a 31/03 23:59:59.999 em SP"
