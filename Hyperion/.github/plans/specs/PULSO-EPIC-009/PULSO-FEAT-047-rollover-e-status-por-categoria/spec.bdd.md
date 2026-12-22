# Spec BDD — Rollover e status por categoria

## Feature: Gastos do mês, status visual e rollover (RN-170)

### Scenario 1: Status do orçamento com totais e categorias sem limite
Given o usuário tem limite de R$ 100 em "Mercado" e gastou R$ 85 em `2026-02`
And possui a categoria de despesa "Lazer" sem limite no mês
When consulta `GET /api/orcamentos/status?mes=2026-02`
Then `resumo` traz `orcamentoTotal=100`, `gastoTotal=85`, `restanteTotal=15` e `percentualUsado=85`
And "Mercado" vem com `status="alerta"` e as categorias ficam ordenadas por `percentualUsado` decrescente
And `categoriasSemOrcamento` contém apenas "Lazer"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "obtém status do orçamento com totais"

### Scenario 2: Faixas de status por percentual
Given o percentual usado de uma categoria
When é classificado por `calcularStatusCategoria`
Then `< 80` resulta em `normal`, `≥ 80 e < 100` em `alerta` e `≥ 100` em `estourado`
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/budgetMapper.test.js` › "calcularStatusCategoria retorna estourado quando >= 100", "calcularStatusCategoria retorna alerta entre 80 e 99", "calcularStatusCategoria retorna normal abaixo de 80"

### Scenario 3: Rollover herda a sobra ao criar categoria nova
Given em `2026-01` a categoria `c1` tinha limite R$ 500, `rolloverAtivo=true` e gasto R$ 300
And `c1` ainda não tem orçamento em `2026-02`
When o usuário salva `c1` em `2026-02` com `limiteValor=100` e `rolloverAtivo=true`
Then o limite gravado é R$ 300 (100 + sobra de 200) com `valorRollover=200`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "infla o limite com a sobra do mês anterior ao criar categoria nova com rollover ativo"; `Codigo/Pulso/api/tests/unit/utils/budgetRolloverUtils.test.js` › "retorna a sobra quando houve gasto menor que o limite", "retorna o limite cheio quando não houve gasto"

### Scenario 4: Sem herança quando o mês anterior estourou ou não tinha rollover
Given o mês anterior estourou (gasto R$ 600 de R$ 500) ou estava com `rolloverAtivo=false`, ou não existe
When o usuário cria a categoria no mês seguinte com rollover ativo
Then `valorRollover=0` e o limite gravado é exatamente o informado
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "não infla o limite quando o mês anterior estourou (sobra negativa)", "não infla o limite quando o mês anterior não tinha rollover ativo"; `Codigo/Pulso/api/tests/unit/utils/budgetRolloverUtils.test.js` › "retorna 0 quando não há orçamento anterior", "retorna 0 quando o rollover estava desativado no mês anterior", "retorna 0 quando o mês anterior estourou o limite (sobra negativa)"

### Scenario 5: Rollover não retroage em mês já criado
Given `c1` já tem orçamento em `2026-02` (limite R$ 300, `valorRollover=200`)
When o usuário salva `c1` com `limiteValor=350` e `rolloverAtivo=true`
Then os gastos do mês anterior não são consultados
And o upsert atualiza só `limiteValor` e `rolloverAtivo` (o `valorRollover` gravado é preservado)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "não recalcula o rollover ao editar um mês que já possui orçamento"

### Scenario 6: Rollover na cópia entre meses
Given a origem tem categorias com `rolloverAtivo=true` e sobra positiva
When o usuário copia a origem para um destino vazio
Then cada categoria é criada no destino com `limiteValor = limite da origem + sobra` e `valorRollover = sobra`
- **Evidência:** ⚠️ Lacuna: `budgetRepository.copiarParaMes` sem teste (o service só é testado com o repository mockado)

### Scenario 7: Aviso de orçamento acima da renda (RN-059)
Given o total de limites do mês é R$ 6.000
When a renda planejada é R$ 5.000
Then `resumo.orcamentoExcedeRenda=true`
And quando a renda planejada é 0 (ou não configurada) o indicador é `false`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "sinaliza orçamento acima da renda planejada (RN-059)", "não sinaliza excedente quando renda planejada é zero"

### Scenario 8: Campos de rollover expostos no status
Given um orçamento com `rolloverAtivo=true` e `valorRollover=200`
When o status do mês é consultado
Then a categoria retorna `rolloverAtivo: true` e `valorRollover: 200`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "repassa rolloverAtivo e valorRollover no status do orçamento"; `Codigo/Pulso/api/tests/unit/utils/budgetMapper.test.js` › "mapOrcamento mapeia campos e converte limiteValor para número"
