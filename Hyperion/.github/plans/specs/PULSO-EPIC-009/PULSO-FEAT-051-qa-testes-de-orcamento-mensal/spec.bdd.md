# Spec BDD — QA — testes de orçamento mensal

## Feature: Regressão unitária do módulo de orçamento

### Scenario 1: Status e totais do mês
Given repositories mockados com limites, gastos, renda e categorias de despesa
When a suíte do `budgetService` da API roda
Then garante `orcamentoTotal`, `gastoTotal`, `percentualUsado`, `categoriasSemOrcamento`, o indicador RN-059 (com renda 0 → `false`) e o repasse de `rolloverAtivo`/`valorRollover`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "obtém status do orçamento com totais", "sinaliza orçamento acima da renda planejada (RN-059)", "não sinaliza excedente quando renda planejada é zero", "repassa rolloverAtivo e valorRollover no status do orçamento"

### Scenario 2: Faixas de status e mapeamento
Given percentuais 79,9 / 80 / 99,9 / 100 / 150 e entidades com e sem categoria
When a suíte do `budgetMapper` roda
Then garante `normal`, `alerta` e `estourado` nas fronteiras e a conversão de `limiteValor` para número com defaults de rollover
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/budgetMapper.test.js` › "calcularStatusCategoria retorna alerta entre 80 e 99", "calcularStatusCategoria retorna estourado quando >= 100", "mapOrcamento suporta categoria ausente"

### Scenario 3: Rollover (RN-170)
Given um mês anterior com ou sem rollover, com sobra, sem gasto ou estourado
When as suítes de `budgetRolloverUtils` e de `salvarOrcamentos` rodam
Then garantem herança só da sobra positiva, nenhuma herança com rollover inativo ou estouro, e nenhum recálculo em mês já existente
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/budgetRolloverUtils.test.js` › "retorna a sobra quando houve gasto menor que o limite", "retorna 0 quando o mês anterior estourou o limite (sobra negativa)"; `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "não recalcula o rollover ao editar um mês que já possui orçamento"

### Scenario 4: Salvar, remover e permissão
Given lotes válidos, vazios ou com categoria de outro usuário
When a suíte do service roda
Then garante upsert + remoção fora da lista, zerar o mês com lista vazia, `403` para categoria alheia e `404` ao remover orçamento inexistente
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "salva orçamentos válidos e remove fora da lista", "salva vazio removendo orçamentos fora da lista", "rejeita salvar quando categoria não pertence ao usuário", "rejeita remover orçamento inexistente"

### Scenario 5: Cópia entre meses
Given destino vazio ou ocupado e origem com ou sem limites
When a suíte do service roda
Then garante `quantidadeCopiada` no sucesso, `409` com destino ocupado e `404` com origem vazia
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "copia orçamento quando origem possui limites e destino está vazio", "rejeita cópia quando destino já possui orçamento", "rejeita cópia quando origem não possui orçamento"

### Scenario 6: Alertas, deduplicação e job
Given categorias em 80% e 100% e notificações já existentes ou não
When as suítes do service e do job rodam
Then garantem 2 notificações criadas sem duplicata, nenhuma criação quando já existe, e o retorno `{ criadas, usuariosVerificados }` do job com o cron `*/20 * * * *`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "verifica limites e cria notificações", "não cria notificação duplicada ao verificar limites"; `Codigo/Pulso/api/tests/unit/jobs/budgetAlertJob.test.js` › "executa job e retorna resultado"; `Codigo/Pulso/api/tests/unit/jobs/registry.test.js` › "mantém os horários atuais dos agendadores"

### Scenario 7: Client HTTP e utilitários do web
Given `api.js` mockado e entradas de período/filtro
When as suítes do web rodam
Then garantem URLs e corpos de `/orcamentos`, `/orcamentos/status`, `/orcamentos/copiar` e `DELETE /orcamentos/:id`, a virada de ano em `mesReferenciaAnterior("2026-01") = "2025-12-01"`, tons/percentuais e filtros locais
- **Evidência:** `Codigo/Pulso/web/tests/unit/services/budgetService.test.js` › "obtem status e lista com/sem mes", "salva, copia e remove orcamento"; `Codigo/Pulso/web/tests/unit/utils/budgetUtils.test.js` › "converte período para mês referência e mês anterior"; `Codigo/Pulso/web/tests/unit/utils/budgetFilterUtils.test.js` › "aplica filtros locais por busca, tipo e categoria"
