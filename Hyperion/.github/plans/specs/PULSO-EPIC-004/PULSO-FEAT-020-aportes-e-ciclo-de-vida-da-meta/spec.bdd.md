# Spec BDD — Aportes e ciclo de vida da meta

## Feature: Aportes, auto-conclusão, transições de status e reabertura

### Scenario 1: Aporte parcial
Given uma meta ATIVA com `valorAlvo` 200 e `valorAtual` 0
When o usuário envia `POST /api/metas/:id/aportes` com `{ valor: 50, data: hoje }`
Then a API responde `201` com `{ meta, aporte }`
And a meta continua ATIVA com `valorAtual` "50.00" e `valorRestante` "150.00"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/metaService.test.js` › "metaService" › "registra aporte parcial sem concluir meta"

### Scenario 2: Aporte que atinge o alvo (RN-063, RF-032)
Given uma meta ATIVA com `valorAlvo` 100 e `valorAtual` 80
When o usuário registra um aporte de 20
Then a meta passa a CONCLUIDA com `concluidaEm` preenchido e `valorRestante` "0.00"
And é criada uma notificação `META_ATINGIDA` com título "Meta atingida", mensagem `Meta "{nome}" concluída!` e `linkAcao: '/goals'`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/metaService.test.js` › "metaService" › "conclui meta quando aporte atinge valor alvo" (notificação verificada desde PULSO-TASK-199)

### Scenario 3: Pausar e retomar
Given uma meta ATIVA
When o usuário envia `PATCH /api/metas/:id` com `{ status: 'PAUSADA' }` e depois `{ status: 'ATIVA' }`
Then a meta é pausada e retomada (retomar limpa `concluidaEm`)
And pausar meta não ATIVA responde `400` "Somente metas ativas podem ser pausadas"; retomar meta não PAUSADA responde `400` "Somente metas pausadas podem ser retomadas"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4: Excluir aporte reabre meta concluída
Given uma meta CONCLUIDA (alvo 100, atual 100) com aportes de 80 e 20
When o usuário envia `DELETE /api/metas/:id/aportes/:aporteId` para o aporte de 20
Then `valorAtual` vira 80, o status volta para ATIVA e `concluidaEm` fica `null`
And a API responde `200` com a meta atualizada (`valorRestante` "20.00"); em meta ATIVA ou PAUSADA o status é mantido
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/metaService.test.js` › "metaService" › "exclui aporte de meta concluída e reabre a meta", "exclui aporte de meta ativa sem alterar status"

### Scenario 5: Conclusão manual, cancelamento e meta concluída
Given uma meta com valor restante maior que zero
When o usuário envia `PATCH` com `{ status: 'CONCLUIDA' }`
Then a API responde `400` "Meta só pode ser concluída quando o valor alvo for atingido"
And `{ status: 'CANCELADA' }` responde `400` "Use a exclusão para remover metas. Metas canceladas não podem ser reativadas"
And qualquer `PATCH` em meta concluída que traga outro campo além de `status: 'CONCLUIDA'` (nome, prazo, `valorAlvo`, descrição...) responde `400` "Meta concluída não pode ser alterada" e nada é gravado
And reenviar apenas `{ status: 'CONCLUIDA' }` em meta concluída responde `200` sem alterar nada (nem `concluidaEm`)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/metaService.test.js` › "editar meta concluída (BUG-14)" (PULSO-TASK-198) (⚠️ conclusão manual com restante > 0 e cancelamento sem teste)

### Scenario 6: Aporte acima do restante ou com data futura (RN-062)
Given uma meta ATIVA com `valorAlvo` 200 e `valorAtual` 150
When o usuário tenta aportar 100, ou informa uma data posterior a hoje
Then a API responde `400` "Valor do aporte não pode ultrapassar o que falta para atingir a meta"
And para data futura responde `400` "Data do aporte não pode ser futura"; valor ≤ 0 responde `400` "Valor deve ser maior que zero"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/metaService.test.js` › "metaService" › "bloqueia aporte acima do saldo restante" (⚠️ só o status 400; data futura e valor ≤ 0 sem teste)

### Scenario 6b: Aportes simultâneos não passam do alvo (RN-062)
Given uma meta ATIVA com `valorAlvo` 100 e `valorAtual` 50
When dois aportes de 50 chegam ao mesmo tempo
Then cada aporte é gravado numa transação de banco que trava a linha da meta, cria o aporte, recalcula `valorAtual` pela soma dos aportes e conclui a meta quando atinge o alvo
And o segundo aporte, ao ver a soma passar de 100, responde `400` "Valor do aporte não pode ultrapassar o que falta para atingir a meta" e nada dele é gravado
- **Evidência:** `Codigo/Pulso/api/tests/unit/repositories/metaRepository.test.js` › "metaRepository.registrarAporteComSoma (BUG-15a)"; `Codigo/Pulso/api/tests/unit/services/metaService.test.js` › "propaga 400 quando a soma dos aportes passaria do alvo (aporte concorrente, RN-062)" (PULSO-TASK-199)

### Scenario 6c: Excluir aporte é tudo ou nada (PULSO-TASK-236)
Given uma meta com um aporte de 50
When o usuário envia `DELETE /api/metas/:id/aportes/:aporteId` e a atualização de `valorAtual`/status da meta falha depois da exclusão do aporte
Then a exclusão do aporte e a atualização da meta rodam no mesmo `prisma.$transaction` e são desfeitas juntas
And a API devolve o erro sem deixar `valorAtual` desalinhado dos aportes
And se a exclusão do aporte falhar, a meta não é atualizada
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/metaService.test.js` › "excluir aporte em transação (PULSO-TASK-236)"; `Codigo/Pulso/api/tests/unit/repositories/metaRepository.test.js` › "metaRepository — excluir aporte em transação (PULSO-TASK-236)"

### Scenario 7: Aporte em meta que não está ativa (RN-064, RN-066)
Given uma meta PAUSADA, CONCLUIDA ou CANCELADA
When o usuário tenta registrar um aporte
Then a API responde `400` com "Meta pausada não recebe aportes", "Meta concluída não recebe mais aportes" ou "Meta não está ativa", respectivamente
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 8: Meta ou aporte de outro usuário (segurança)
Given uma meta ou um aporte que não pertence ao usuário autenticado (ou aporte de outra meta)
When ele tenta registrar ou excluir aporte
Then a API responde `404` "Meta não encontrada" ou `404` "Aporte não encontrado" (consultas filtradas por `usuarioId` e `metaId`)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/metaService.test.js` › "metaService" › "rejeita excluir aporte inexistente" (⚠️ parcial: meta de outro usuário sem teste)
