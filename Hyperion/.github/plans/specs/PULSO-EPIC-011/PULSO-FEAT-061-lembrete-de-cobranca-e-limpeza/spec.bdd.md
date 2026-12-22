# Spec BDD — Lembrete de cobrança e limpeza

## Feature: Lembrete de cobrança (RF-120/RN-086) e retenção de divisões quitadas

### Scenario 1: Um lembrete para vários pendentes
Given a divisão "Jantar no Outback" com "maria" e "pedro" pendentes (R$ 40,00 cada)
When o usuário envia `POST /api/divisoes/d1/lembrete` com `{ participanteIds: ["p1", "p2"] }`
Then `reminderService.criarLembrete` é chamado uma vez com título "Cobrar Maria e Pedro — Jantar no Outback" e `valor: 80`
And o vencimento padrão é hoje + 2 dias (se `dataVencimento` não vier no corpo)
And o lembrete é vinculado aos dois participantes (N:N) na mesma escrita que o cria (sem lembrete órfão se o vínculo falhar) e a API responde `201` com o lembrete (PULSO-TASK-196)
And `titulo`, `valor`, `dataVencimento`, `horaLembrete`, `antecedencia`, `categoria`, `sincronizarGoogle` e `repetirCadaDias` enviados no corpo são repassados ao módulo Lembretes
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "criarLembreteCobranca" › "cria um único Lembrete combinando vários participantes pendentes (RN-086)"; `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` › "vincula participantes de divisão na mesma escrita que cria o lembrete (PULSO-TASK-196)" (⚠️ parcial: vencimento padrão e repasse de campos opcionais sem teste)

### Scenario 2: Nenhum participante selecionado
Given uma divisão do usuário
When envia `POST /api/divisoes/d1/lembrete` com `participanteIds: []`
Then a API responde `400` "Selecione ao menos um participante" (Zod; o service repete com "Selecione ao menos um participante para lembrar")
And nenhum lembrete é criado
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "criarLembreteCobranca" › "rejeita quando nenhum participante é selecionado"

### Scenario 3: Participante já pagou ou pagou a conta
Given um participante `PAGO` ou com `pagouAConta: true`
When ele é incluído em `participanteIds`
Then a API responde `400` "{Nome} já pagou (ou pagou a conta) e não precisa de lembrete"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "criarLembreteCobranca" › "rejeita lembrete para participante que já pagou", "rejeita lembrete para quem pagou a conta"

### Scenario 4: Lembrete duplicado
Given "Maria" já coberta por um lembrete ainda não pago
When o usuário tenta criar outro lembrete incluindo "Maria"
Then a API responde `400` "Maria já tem um lembrete de cobrança pendente"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "criarLembreteCobranca" › "rejeita criar lembrete duplicado para participante que já tem um pendente"

### Scenario 5: Cancelamento automático do lembrete
Given um lembrete ativo cobrindo um ou mais participantes
When um participante coberto é marcado como pago
Then o lembrete é marcado como pago (`reminderService.marcarComoPago`) somente se todos os participantes cobertos estiverem `PAGO` ou tiverem pago a conta
And se ainda houver participante coberto pendente, o lembrete continua ativo
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "marcarParticipantePago / desmarcarParticipantePago" › "cancela automaticamente o lembrete de cobrança quando todos os participantes cobertos por ele já pagaram", "NÃO cancela o lembrete quando ainda há participante coberto por ele pendente"

### Scenario 6: Exclusão manual remove lembretes e bloqueia quitadas
Given uma divisão `ATIVA` com lembretes vinculados (pagos ou não)
When o usuário envia `DELETE /api/divisoes/d1`
Then cada lembrete é removido via `reminderService.removerLembrete` (inclusive o evento no Google, se houver) antes de excluir a divisão
And para uma divisão `QUITADA` a API responde `400` "Não é possível excluir uma divisão já quitada. A limpeza é automática após 180 dias"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "excluirDivisao / editarDivisao" › "remove os lembretes de cobrança vinculados antes de excluir a divisão (evita órfãos)", "bloqueia excluir divisão quitada"

### Scenario 7: Limpeza diária de quitadas antigas
Given divisões `QUITADA` com `quitadaEm` anterior a hoje − 180 dias
When o job `expense-split-cleanup` roda (agendado `30 2 * * *` em `America/Sao_Paulo` e também disparado por `/api/cron/daily`)
Then os lembretes de cobrança vinculados a essas divisões são removidos antes via `reminderService.removerLembrete` (uma falha isolada é registrada em log e não interrompe a limpeza) (PULSO-TASK-195)
And essas divisões (e seus participantes, em cascata) são excluídas e o job retorna `{ removidas: N, lembretesRemovidos: M }`
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/expenseSplitCleanupJob.test.js` › "expenseSplitCleanupJob" › "remove divisões quitadas antigas", "remove os lembretes vinculados antes de excluir as divisões (PULSO-TASK-195)", "falha ao remover um lembrete não impede a limpeza" (⚠️ parcial: o filtro `status`/`quitadaEm` do repository não é testado)

### Scenario 8: Participante de outra divisão ou divisão de outro usuário (segurança)
Given um `participanteId` que não pertence à divisão informada, ou uma divisão de outro usuário
When o usuário chama `POST /api/divisoes/:id/lembrete`
Then a API responde `404` "Participante não encontrado" ou "Divisão não encontrada"
And sem autenticação a rota responde `401`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado
