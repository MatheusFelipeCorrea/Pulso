# Spec BDD — QA — testes de metas

## Feature: Regressão automatizada do módulo de metas

### Scenario 1: Criação de meta respeita prazo futuro (RN-061)
Given a suíte do `metaService` da API com relógio fixo em 2026-06-10
When roda os casos de criação
Then garante `400` "Prazo da meta deve ser uma data futura" para prazo passado e a criação com prazo futuro
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/metaService.test.js` › "metaService" › "rejeita meta com prazo no passado", "cria meta com tipo inferido"

### Scenario 2: Aportes e auto-conclusão (RN-062, RN-063)
Given a suíte do `metaService` com o repositório mockado
When roda os casos de aporte
Then garante que aporte parcial mantém a meta ATIVA, que aporte que atinge o alvo conclui a meta e que aporte acima do restante gera `400`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/metaService.test.js` › "metaService" › "registra aporte parcial sem concluir meta", "conclui meta quando aporte atinge valor alvo", "bloqueia aporte acima do saldo restante"

### Scenario 3: Exclusão de aporte com reabertura
Given a suíte do `metaService`
When roda os casos de exclusão de aporte
Then garante a reabertura CONCLUIDA → ATIVA com `concluidaEm: null`, a manutenção do status em meta ativa e `404` "Aporte não encontrado"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/metaService.test.js` › "metaService" › "exclui aporte de meta concluída e reabre a meta", "exclui aporte de meta ativa sem alterar status", "rejeita excluir aporte inexistente"

### Scenario 4: Sugestão de reserva de emergência (RF-142)
Given as suítes de service e util da API e o service HTTP do web
When rodam
Then garantem a janela de 3 meses de despesas, o padrão de 6 meses, meses customizados, resultado nunca negativo e a URL `/metas/sugestao-reserva-emergencia` com e sem `meses`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/metaService.test.js` › "metaService" › "sugere valor de reserva de emergência com base no gasto médio mensal"; `Codigo/Pulso/api/tests/unit/utils/metaBalanceUtils.test.js` › "metaBalanceUtils#calcSugestaoReservaEmergencia"; `Codigo/Pulso/web/tests/unit/services/metaService.test.js` › "services/metaService"

### Scenario 5: Ícone da meta pelo nome
Given a suíte `getGoalIcon`
When recebe nomes como "Viagem para Macaé", "Carro novo", "Faculdade", "Reserva de emergência" ou um nome sem correspondência
Then retorna o ícone esperado (avião, carro, formatura, cofrinho) ou o alvo padrão
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/goalIconRules.test.js` › "getGoalIcon"

### Scenario 6: Smoke de renderização da página e do card
Given a página e o card de meta com dados mockados
When são renderizados
Then a página mostra "Metas Financeiras" e o card mostra o nome da meta
- **Evidência:** `Codigo/Pulso/web/tests/unit/pages/goalsPage.test.jsx` › "GoalsPage" › "renderiza sem quebrar"; `Codigo/Pulso/web/tests/unit/components/goalCard.test.jsx` › "GoalCard" › "renderiza meta ativa"

### Scenario 7: Cálculos de progresso, sugestão mensal e vencimento
Given a matriz da TASK-048 prevê esses casos em `metaBalanceUtils.test.js`
When a suíte roda
Then deveria verificar `calcProgressoMeta` (limite de 100%), `calcValorMensalSugerido` (RN-067), `inferirTipoMeta` e `metaEstaVencida` (RN-068)
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/metaBalanceUtils.test.js` › "metaBalanceUtils — progresso, sugestão mensal e vencimento (PULSO-TASK-227)" › "calcProgressoMeta", "diffMesesAte e inferirTipoMeta", "calcValorMensalSugerido (RN-067)", "metaEstaVencida (RN-068)"

### Scenario 8: Transições de status, notificação e isolamento por usuário
Given os fluxos de `editarMeta`, `listarMetas`, `calcularResumo`, `excluirMeta` e a notificação `META_ATINGIDA`
When a suíte roda
Then deveria verificar pausar/retomar/concluir, bloqueios de CANCELADA e de meta concluída, `404` para meta de outro usuário e o envio da notificação
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/metaService.test.js` › "transições de status na edição (PULSO-TASK-227)", "isolamento por usuário (PULSO-TASK-227)", "editar meta concluída (BUG-14)", "conclui meta quando aporte atinge valor alvo" (notificação `META_ATINGIDA`); `Codigo/Pulso/api/tests/integration/authIsolation.test.js` (rotas). ⚠️ `calcularResumo` segue sem teste.
