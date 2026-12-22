# Spec BDD — Cálculos — sobra, tempo e parcelas

## Feature: Motor de simulação financeira do planejamento de compra

### Scenario 1: Sobra mensal como média dos últimos 3 meses
Given um usuário com sobras de R$ 1.000, R$ 2.000 e R$ 3.000 no mês atual e nos 2 anteriores
When o contexto financeiro é montado (`montarContexto`)
Then `sobraMensal` é R$ 2.000
And as transações são agregadas por tipo em 3 consultas, uma por mês
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/purchasePlanningService.test.js` › "purchasePlanningService" › "calcula sobra mensal como média dos últimos 3 meses (RN-088)"

### Scenario 2: Meses para comprar com sobra positiva
Given um item de R$ 4.000 sem meta vinculada
And sobra mensal de R$ 500
When os meses para comprar são calculados
Then o resultado é 8 (arredondado para cima)
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js` › "purchasePlanningUtils" › "calcula meses para comprar"

### Scenario 3: Sobra média negativa ou zero
Given um usuário cuja média de (receita − despesa) nos 3 meses é negativa
When o painel é montado
Then `sobraMensal` é 0 (piso)
And `mesesParaComprar` de cada item é `null` (exibido como "Sem sobra mensal")
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js` › "purchasePlanningUtils" › "calcula meses para comprar" (parcial: só `calcMesesParaComprar(4000, 0)` → `null`; o piso não tem teste)

### Scenario 4: Tempo estimado usa o valor restante da meta vinculada
Given um item de R$ 3.000 vinculado a uma meta com R$ 2.000 já aportados de R$ 3.000
And sobra mensal de R$ 500
When o item é mapeado
Then `mesesParaComprar` é 2 (R$ 1.000 restantes ÷ R$ 500)
And se a meta já atingiu o alvo, `mesesParaComprar` é 0 ("Meta atingida" na UI)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado do `mapItem`

### Scenario 5: Parcela e comprometimento da renda
Given um item de R$ 4.000 simulado em 12 parcelas
And renda mensal de R$ 5.000
When o comprometimento é calculado
Then a parcela é R$ 333,33, o percentual é 6,7% e o nível é `saudavel`
And o item traz simulações para `[parcelas, 6]` sem duplicar (ex.: 12x e 6x)
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js` › "purchasePlanningUtils" › "calcula comprometimento da parcela" (as simulações do mapper não têm teste)

### Scenario 6: Classificação por nível de comprometimento e impacto total (RN-091)
Given percentuais de 20%, 25% e 35%
When o nível é classificado
Then 20% é `saudavel`, 25% é `atencao` e 35% é `arriscado`
And o resumo do painel retorna `totalImpactoRenda` somando o comprometimento mensal das parcelas simuladas em relação à renda (além de `mediaImpactoRenda`)
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js` › "purchasePlanningUtils" › "marca nível arriscado acima de 30%"; `Codigo/Pulso/api/tests/unit/services/purchasePlanningService.test.js` › "listarPainel — comprometimento total de parcelas (RN-091 / PULSO-TASK-206)"; `Codigo/Pulso/web/tests/unit/utils/purchasePlanningUtils.test.js`

### Scenario 7: Renda ausente
Given um usuário sem `rendaMensalPlanejada` nem `valorSalario` configurados
When o contexto é montado
Then `rendaMensal` usa as receitas do mês atual
And se ainda assim a renda for 0, o comprometimento retorna percentual 0 e nível `saudavel` (sem divisão por zero)
- **Evidência:** ⚠️ Lacuna na API; o equivalente web está em `Codigo/Pulso/web/tests/unit/utils/purchasePlanningUtils.test.js` › "retorna saudável sem estourar quando não há renda cadastrada"

### Scenario 8: Inferência de categoria e dicas do dia
Given os nomes "iPhone 15", "Geladeira Frost Free", "Tênis de corrida", "Bicicleta aro 29", "Fone de ouvido bluetooth" e "Presente misterioso"
When a categoria é inferida
Then os resultados são ELETRONICOS, CASA_ELETRODOMESTICOS, VESTUARIO, VEICULO, ACESSORIOS e OUTROS
And as dicas do dia são 4, iguais para a mesma data e diferentes em dias consecutivos
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/purchasePlanningUtils.test.js` › "purchasePlanningUtils" › "infere categoria pelo nome", "seleciona sempre a quantidade pedida de dicas", "roda as dicas de forma diferente em dias diferentes", "é determinístico para a mesma data"
