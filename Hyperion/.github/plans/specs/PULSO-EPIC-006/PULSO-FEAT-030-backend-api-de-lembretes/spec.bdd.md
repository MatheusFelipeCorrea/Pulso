# Spec BDD — Backend — API de lembretes

## Feature: CRUD de lembretes financeiros em `/api/lembretes`

### Scenario 1: Criar lembrete sem sincronizar com o Google
Given um usuário autenticado
When envia `POST /api/lembretes` com `{ titulo: " Conta ", dataVencimento: "<ISO datetime>" }` sem `sincronizarGoogle`
Then a API responde `201` com o lembrete mapeado (título aparado, `horaLembrete` "10:00", `antecedencia` "UM_DIA", `categoria` "OUTRO", `sincronizado: false`)
And o corpo inclui `diasAteVencimento`, `antecedenciaLabel` e `categoriaLabel`
And nenhuma chamada ao Google é feita
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` › "cria lembrete sem sincronizar Google"; `Codigo/Pulso/api/tests/unit/utils/reminderMapper.test.js` › "mapLembrete mapeia campos com labels de antecedência e categoria"

### Scenario 2: Listar lembretes do mês
Given um usuário com lembretes em vários meses
When envia `GET /api/lembretes?mes=2026-01`
Then a API responde `200` com apenas os lembretes do usuário com vencimento no mês, ordenados por `dataVencimento` ascendente
And os limites do mês são calculados no fuso do app (01/01 00:00 a 31/01 23:59:59.999 em SP), independentemente do fuso do servidor
And cada item traz `diasAteVencimento` calculado em relação a hoje
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` › "lista lembretes do mês", "usa os limites do mês em SP com servidor em %s", "sem ?mes= não aplica limites"

### Scenario 3: Recorrência mensal normalizada
Given um usuário autenticado
When cria um lembrete com `repetirMensal: true` e `diaRecorrencia: 15`
Then o lembrete é persistido com `repetirMensal: true` e `diaRecorrencia: 15`
And, se `diaRecorrencia` não vier, usa o dia da data de vencimento limitado ao intervalo 1–28
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` › "normaliza recorrência mensal com dia informado" (⚠️ Lacuna: limite 1–28 sem `diaRecorrencia` informado sem teste)

### Scenario 4: Falha de sync na criação preserva o lembrete (RN-097)
Given um usuário que pediu `sincronizarGoogle: true`
And o Google Agenda está desconectado ou a chamada ao Google falha
When envia `POST /api/lembretes`
Then o lembrete continua salvo e a resposta é `201` com `sincronizado: false` e `googleEventId: null`
And o erro de sync não é propagado ao cliente
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` › "preserva lembrete quando sync falha (RF-058b)", "preserva lembrete quando Google não está conectado (RF-058b)"

### Scenario 5: Editar e desligar a sincronização
Given um lembrete sincronizado (`googleEventId` "evt-4")
When envia `PATCH /api/lembretes/:id` com `{ titulo: "Conta Atualizada", sincronizarGoogle: false }`
Then o evento Google é removido e o lembrete fica com `googleEventId: null` e `sincronizado: false`
And, se o Google estiver desconectado com `sincronizarGoogle: true`, as alterações são gravadas e a resposta `200` traz `sincronizado: false` (mesmo comportamento da criação, RN-097)
And, se o Google estiver conectado mas a chamada falhar, o lembrete é marcado `sincronizado: false` e o erro é propagado
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` › "atualiza lembrete e remove sync ao desativar sincronização", "reverte sync parcial quando atualização com Google falha", "edição com Google desconectado grava e responde sem erro, como a criação"

### Scenario 5b: Repetir a cada N dias pela API (BUG-10)
Given um usuário autenticado
When envia `POST /api/lembretes` ou `PATCH /api/lembretes/:id` com `repetirCadaDias` inteiro positivo (ou `null` no `PATCH` para desligar)
Then o valor chega ao service e é gravado no lembrete
And `repetirCadaDias` 0, negativo ou fracionário responde `400`
- **Evidência:** `Codigo/Pulso/api/tests/unit/schemas/reminderSchemas.test.js` › "mantém repetirCadaDias na criação", "mantém repetirCadaDias na edição e aceita null para desligar", "rejeita repetirCadaDias inválido (%p)"; `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` › "cria lembrete repassando repetirCadaDias", "edição grava repetirCadaDias (inclusive null para desligar)"

### Scenario 6: Marcar como pago e excluir (RN-099)
Given um lembrete com `googleEventId`
When envia `POST /api/lembretes/:id/pagar`
Then o evento Google é removido e a resposta `200` traz `pago: true`, `googleEventId: null`, `sincronizado: false`
And nenhuma transação é criada
When envia `DELETE /api/lembretes/:id`
Then o evento Google (se houver) é removido, o lembrete é excluído e a resposta é `204`
When envia `PATCH /api/lembretes/:id` com `pago: true` (mesmo com `sincronizarGoogle: true`)
Then o evento Google é removido e o lembrete fica com `googleEventId: null` e `sincronizado: false`, sem re-sincronizar
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` › "marca lembrete como pago removendo evento google", "remove lembrete e evento google quando vinculado", "PATCH com pago: true remove o evento do Google e não re-sincroniza (RN-099)"

### Scenario 6b: Reativar lembrete pago volta a sincronizar com o Google (PULSO-TASK-237)
Given um lembrete pago (sem `googleEventId`, `sincronizado: false`) de um usuário com o Google Agenda conectado
When envia `PATCH /api/lembretes/:id` com `pago: false` (sem `sincronizarGoogle`)
Then o lembrete volta a pendente e é sincronizado como na criação/edição: um novo evento é criado e a resposta `200` traz `sincronizado: true` e o novo `googleEventId`
And com o Google desconectado a reativação responde `200` com `sincronizado: false`, sem erro
And se o Google falhar a reativação é mantida e responde `200` com `sincronizado: false`
And com `sincronizarGoogle: false` explícito o lembrete reativado fica fora do Google
And `pago: false` em lembrete que já estava pendente não força sincronização
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` › "reativar lembrete pago re-sincroniza com o Google (PULSO-TASK-237)"

### Scenario 7: Dados inválidos
Given um usuário autenticado
When envia `POST /api/lembretes` com `titulo` vazio, `dataVencimento` fora do formato ISO datetime, `horaLembrete` "25:00", `antecedencia`/`categoria` fora dos enums ou `diaRecorrencia` 29
Then a API responde `400` com a primeira mensagem do Zod (ex.: "Título é obrigatório", "Data de vencimento inválida", "Use o formato HH:MM")
And `GET /api/lembretes?mes=2026-1` responde `400` "Use o formato YYYY-MM"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado dos schemas `reminderSchemas.js` nem das rotas

### Scenario 8: Lembrete de outro usuário ou requisição sem autenticação (segurança)
Given um lembrete que pertence a outro usuário
When envia `PATCH`, `POST /:id/pagar` ou `DELETE` com esse `id`
Then a busca filtra por `{ id, usuarioId }` e a API responde `404` "Lembrete não encontrado"
And qualquer rota de `/api/lembretes` sem access token válido responde `401` ("Token não fornecido ou inválido." / "Token expirado." / "Token inválido.")
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` › "rejeita atualização para lembrete inexistente"; `Codigo/Pulso/api/tests/integration/authIsolation.test.js` › "Isolamento entre usuários (TST-01)" › "lembretes: delete de recurso de outro usuário responde 404 sem efeitos", "lembretes: o dono consegue excluir o próprio recurso (controle positivo)"; "Autenticação das rotas (TST-01)" › "get /api/lembretes sem token responde 401", "rejeita token expirado" (PULSO-TASK-226; ⚠️ `/pagar` de outro usuário segue coberto só no service)
