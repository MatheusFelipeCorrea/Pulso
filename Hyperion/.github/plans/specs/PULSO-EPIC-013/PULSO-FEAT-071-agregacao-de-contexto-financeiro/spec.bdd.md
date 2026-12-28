# Spec BDD — Agregação de contexto financeiro

> Testes em `Codigo/Pulso/api/tests/unit/services/insights/insightContextService.test.js` (fixtures em `Codigo/Pulso/api/tests/helpers/insightFixtures.js`).

## Feature: dossiê do mês por usuário

### Scenario 1: Série, resumo e comparativos por categoria
Given transações dos últimos meses
When o contexto do mês é agregado
Then há uma série de 6 meses, o resumo do mês com variação contra o anterior e cada categoria comparada ao mês anterior e à média dos meses anteriores com movimento, no máximo 3 (até 8 categorias)
- **Evidência:** `insightContextService.test.js` › "monta a série de 6 meses, o resumo e os comparativos por categoria", "histórico de um mês com gasto estável não infla a média"

### Scenario 2: Estabelecimentos e saldos por recurso
Given despesas com descrição e recursos diferentes
When o contexto é agregado
Then lista os estabelecimentos que mais pesaram no mês (vezes, total e média) e os saldos e gastos por recurso
- **Evidência:** `insightContextService.test.js` › "lista os estabelecimentos que mais pesaram e os saldos por recurso"

### Scenario 3: Orçamento, metas e perfil sem dados sensíveis
Given orçamento, metas ativas e configuração do usuário
When o contexto é agregado
Then traz limite, gasto e % usado do orçamento, progresso e prazo das metas e só `modoUso`, renda planejada e uso de VA/VR do perfil
- **Evidência:** `insightContextService.test.js` › "inclui orçamento, metas e perfil sem dados sensíveis"

### Scenario 4: Mês fechado e usuário sem movimento
Given um mês que já fechou, ou um usuário sem transações
When o contexto é agregado
Then o mês fechado considera todos os dias, e sem movimento `temDados` é falso
- **Evidência:** `insightContextService.test.js` › "mês fechado considera todos os dias e usuário sem movimento fica sem dados"

### Scenario 5: Transações sem categoria
Given despesas sem categoria
When o contexto é agregado
Then elas entram como "Sem categoria"
- **Evidência:** `insightContextService.test.js` › 'transações sem categoria entram como "Sem categoria"'

### Scenario 6: Isolamento por usuário
Given um `usuarioId`
When os dados são carregados
Then todas as consultas (transações, categorias, orçamento, metas e configuração) filtram por ele
And em mês fechado o saldo acumulado vai só até o fim daquele mês
- **Evidência:** `insightContextService.test.js` › "sempre filtra pelo usuário informado", "mês fechado limita o saldo ao fim daquele mês"

### Scenario 7: Orçamento com erro
Given que a leitura do orçamento falha
When os dados são carregados
Then o contexto é montado com o orçamento vazio
- **Evidência:** `insightContextService.test.js` › "orçamento com erro não derruba o contexto"

### Scenario 8: Utilitários de meses
Given um mês `YYYY-MM`
When o deslocamento ou a lista de meses é calculado
Then os meses atravessam a virada de ano corretamente
- **Evidência:** `insightContextService.test.js` › "calcula deslocamento e lista de meses"
