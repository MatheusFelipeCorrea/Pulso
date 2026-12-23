# Spec BDD — Pagamentos, quitação e saldo

## Feature: Ciclo de pagamento por participante e saldo consolidado

### Scenario 1: Último pagamento quita a divisão
Given uma divisão `ATIVA` em que "Você" pagou a conta e "João" está `PENDENTE`
When o usuário envia `PATCH /api/divisoes/d1/participantes/p1/pagar`
Then "João" passa a `PAGO` com `dataPagamento`
And, como todos estão `PAGO`, a divisão vira `QUITADA` com `quitadaEm` preenchido
And a API responde `200` com a divisão mapeada (`status: "QUITADA"`)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "marcarParticipantePago / desmarcarParticipantePago" › "marca participante pendente como pago e quita a divisão quando todos ficam pagos (RN-085)"

### Scenario 2: Pagamento parcial mantém a divisão ativa
Given uma divisão `ATIVA` com dois participantes pendentes
When só um deles é marcado como pago
Then a divisão continua `ATIVA` e o outro participante segue `PENDENTE`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado específico (o caminho é o mesmo de `sincronizarStatusDivisao`, testado apenas nos extremos)

### Scenario 3: Desmarcar pagamento reabre a divisão
Given uma divisão `QUITADA` em que "João" está `PAGO`
When o usuário envia `PATCH /api/divisoes/d1/participantes/p1/despagar`
Then "João" volta a `PENDENTE` com `dataPagamento: null`
And a divisão volta a `ATIVA` com `quitadaEm: null`
And o lembrete de cobrança mais recente de "João" que tinha sido cancelado volta a ficar pendente (`pago: false`), a menos que ele já tenha um lembrete ativo (PULSO-TASK-195)
And a API responde `200`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "marcarParticipantePago / desmarcarParticipantePago" › "desmarcar pagamento reabre a divisão quitada (RN-085, via inversa)", "desmarcar pagamento reativa o lembrete de cobrança cancelado mais recente (PULSO-TASK-195)", "desmarcar pagamento não reativa lembrete se o participante já tem um ativo"

### Scenario 4: Bloqueios ao marcar como pago
Given uma divisão do usuário
When tenta marcar como pago quem pagou a conta
Then a API responde `400` "Quem pagou a conta já está quitado automaticamente"
When tenta marcar como pago quem já está `PAGO`
Then a API responde `400` "Participante já está marcado como pago"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "marcarParticipantePago / desmarcarParticipantePago" › "rejeita marcar como pago quem já pagou a conta" (⚠️ parcial: pagamento duplicado sem teste)

### Scenario 5: Bloqueios ao desmarcar
Given uma divisão do usuário
When tenta desmarcar quem pagou a conta
Then a API responde `400` "Quem pagou a conta não pode ser marcado como pendente"
When tenta desmarcar quem já está `PENDENTE`
Then a API responde `400` "Participante já está pendente"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Saldo consolidado
Given a divisão d1 em que "Você" pagou a conta e "João" ainda deve R$ 40,00
And a divisão d2 em que "Pedro" pagou a conta e "Você" ainda deve R$ 30,00
When o usuário chama `GET /api/divisoes/resumo`
Then a API responde `200` com `{ meDevem: 40, euDevo: 30, saldo: 10, possuiDivisoes: true }`
And só divisões `ATIVA` entram na soma (pendentes dos outros quando o organizador pagou; a parte do organizador quando ele está `PENDENTE`)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "calcularResumo" › "calcula meDevem e euDevo cruzando quem pagou cada divisão"

### Scenario 7: Usuário sem divisões
Given um usuário que nunca criou divisões
When chama `GET /api/divisoes/resumo`
Then recebe `meDevem: 0`, `euDevo: 0` e `possuiDivisoes: false`
And `possuiDivisoes` fica `true` se existir qualquer divisão criada, inclusive só quitadas
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "calcularResumo" › "possuiDivisoes é falso quando o usuário nunca criou nenhuma"

### Scenario 8: Participante ou divisão inexistente / de outro usuário (segurança)
Given um `participanteId` que não pertence à divisão, ou uma divisão de outro usuário
When chama `.../pagar` ou `.../despagar`
Then a API responde `404` "Participante não encontrado" ou "Divisão não encontrada"
And sem autenticação as rotas respondem `401` pelo `authMiddleware`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 9: Pagar/despagar é atômico (PULSO-TASK-196)
Given uma divisão `ATIVA` em que só "João" está `PENDENTE`
When o usuário marca "João" como pago e a gravação da quitação falha no meio
Then nada é gravado: "João" continua `PENDENTE` e a divisão continua `ATIVA` (`prisma.$transaction` desfaz a operação)
And a API responde erro, sem estado parcial
And o mesmo vale ao desmarcar (participante volta a `PENDENTE` e a divisão reabre juntos, ou nenhum dos dois)
- **Evidência:** `Codigo/Pulso/api/tests/unit/repositories/expenseSplitRepository.test.js` › "expenseSplitRepository.registrarStatusParticipante (PULSO-TASK-196)" › "grava participante e quitação dentro da mesma transação", "reabre a divisão quitada quando um participante volta a pendente", "propaga a falha no meio da transação (rollback) sem gravar fora dela"
