# Spec BDD — Cálculos, progresso e reserva de emergência

## Feature: Utilitários de domínio de metas e sugestão de reserva de emergência (RF-142)

### Scenario 1: Sugestão de reserva com quantidade padrão de meses
Given um usuário autenticado com R$ 3.000,00 em despesas nos 3 meses completos anteriores ao mês corrente
When envia `GET /api/metas/sugestao-reserva-emergencia` sem `meses`
Then a API consulta `transactionRepository.calcularAgregados` com `tipo: 'DESPESA'` do 1º dia de 3 meses atrás até o último dia do mês anterior, com o mês corrente e os limites calculados no fuso do app (America/Sao_Paulo), independentemente do fuso do servidor
And responde `200` com `{ mediaGastoMensal: "1000.00", meses: 6, valorSugerido: "6000.00", mesesHistoricoAnalisado: 3 }`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/metaService.test.js` › "metaService" › "sugere valor de reserva de emergência com base no gasto médio mensal", "na virada do mês usa o mês do fuso do app, mesmo com servidor em UTC", "na virada do ano considera os meses do ano anterior"

### Scenario 2: Sugestão com quantidade de meses customizada
Given um usuário com R$ 1.500,00 em despesas no período analisado
When envia `GET /api/metas/sugestao-reserva-emergencia?meses=3`
Then a API responde com `mediaGastoMensal: "500.00"`, `meses: 3` e `valorSugerido: "1500.00"`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/metaService.test.js` › "metaService" › "sugere reserva de emergência com quantidade de meses customizada"; `Codigo/Pulso/api/tests/unit/utils/metaBalanceUtils.test.js` › "metaBalanceUtils#calcSugestaoReservaEmergencia" › "aceita uma quantidade de meses customizada"

### Scenario 3: Entradas inválidas no cálculo da reserva
Given `calcSugestaoReservaEmergencia` recebe média negativa, nula ou meses inválidos
When calcula a sugestão
Then nunca retorna valor negativo (média negativa ou nula → 0; meses ≤ 0 → 1 mês)
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/metaBalanceUtils.test.js` › "metaBalanceUtils#calcSugestaoReservaEmergencia" › "nunca retorna um valor negativo mesmo com entradas inválidas"

### Scenario 4: Query `meses` fora do intervalo
Given um usuário autenticado
When envia `meses` não inteiro, ≤ 0 ou maior que 60
Then a API responde `400` com a primeira mensagem de validação do Zod (o schema não define mensagem customizada)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 5: Progresso da meta
Given uma meta com `valorAlvo` 200 e `valorAtual` 50
When é mapeada para a resposta (`mapMeta`)
Then `valorRestante` é "150.00" e `percentual` é "25.0"
And se `valorAtual` superar o alvo, `valorRestante` fica "0.00" e `percentual` é limitado a "100.0"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/metaService.test.js` › "metaService" › "registra aporte parcial sem concluir meta" (⚠️ parcial: verifica só `valorRestante`; limite de 100% sem teste)

### Scenario 6: Sugestão mensal e tipo da meta (RN-067, RF-030)
Given uma meta ATIVA com valor restante e prazo em N meses
When `calcValorMensalSugerido` e `inferirTipoMeta` são aplicados
Then o valor mensal é `valorRestante ÷ max(1, N)` (0 se nada falta) e `mesesRestantes` = `max(1, N)`
And N ≤ 6 resulta em `CURTO_PRAZO`; N > 6 em `LONGO_PRAZO`
And no web o equivalente semanal (RF-029) é `mensal × 12 ÷ 52`, exibido no card e na prévia do formulário
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/goalFormModal.test.jsx` › "sugestão semanal (RF-029)" (PULSO-TASK-201) (⚠️ parcial: cálculo mensal da API sem teste)

### Scenario 7: Meta vencida (RN-068)
Given uma meta ATIVA ou PAUSADA com prazo anterior a hoje (fuso da aplicação)
When é mapeada para a resposta
Then `vencida` é `true`, sem alterar o status da meta
And metas CONCLUIDA ou CANCELADA retornam `vencida: false`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 8: Isolamento e autenticação da sugestão (segurança)
Given uma requisição à rota de sugestão
When não há token, a API responde `401` "Token não fornecido ou inválido."
And quando autenticada, a agregação considera apenas transações do `req.user.id`
- **Evidência:** `Codigo/Pulso/api/tests/unit/middlewares/authMiddleware.test.js` › "authMiddleware" › "rejeita quando header não existe"; `Codigo/Pulso/api/tests/unit/services/metaService.test.js` › "metaService" › "sugere valor de reserva de emergência com base no gasto médio mensal" (verifica chamada com `usr-1`)
