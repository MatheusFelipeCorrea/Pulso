# Spec BDD — Jobs — alertas e recorrência

## Feature: Jobs diários de alerta de vencimento e de recorrência de lembretes

### Scenario 1: Alerta no dia calculado pela antecedência (RN-094/RN-095)
Given hoje é 10/01/2026 no fuso do app
And um lembrete não pago vence em 11/01 com antecedência `UM_DIA` e outro vence em 20/01
When o job de alertas roda
Then apenas o primeiro gera notificação `LEMBRETE_VENCIMENTO` com título "Lembrete: <título>", mensagem "<rótulo da antecedência> do vencimento (dd/mm/aaaa)." (com "Valor: R$ …" se houver valor) e `linkAcao` "/calendar"
And o retorno é `{ criadas: 1, verificados: 2, dataReferencia: "2026-01-10" }`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/reminderAlertService.test.js` › "cria notificações só para lembretes da data de alerta"; `Codigo/Pulso/api/tests/unit/utils/reminderAntecedencia.test.js` › "expõe dias de antecedência corretos"

### Scenario 2: Antecedência desconhecida e deduplicação
Given um lembrete com antecedência fora do mapa
When a data de alerta é calculada
Then usa 1 dia antes como padrão
And, se já existe notificação com o mesmo `lembreteId` e `dataAlerta` nos metadados, nenhuma nova é criada
And para os valores do enum (`NO_DIA`, `UM_DIA`, `TRES_DIAS`, `CINCO_DIAS`, `UMA_SEMANA`) a data de alerta é 0, 1, 3, 5 e 7 dias antes do vencimento
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/reminderAlertService.test.js` › "calcula data de alerta por antecedência %s", "usa 1 dia antes quando a antecedência não é reconhecida", "não duplica a notificação de um lembrete já avisado na data de alerta" (PULSO-TASK-228); `Codigo/Pulso/api/tests/unit/services/notificationService.test.js` › "verifica duplicidade de lembrete apenas com metadados completos"

### Scenario 3: Gerar instância mensal do template (RN-098)
Given hoje é 05/01/2026 e um template (pago ou não) com `repetirMensal: true` e `diaRecorrencia: 10`
And não existe lembrete do template (nem o próprio template) em 10/01/2026
When o job de recorrência roda
Then é criado um lembrete em 10/01/2026 com título, valor, hora (`horaLembrete`), antecedência e categoria do template, `lembreteTemplateId` = id do template, `repetirMensal: false` e `sincronizado: false`
And sem `diaRecorrencia` usa o dia 1, limitado ao último dia do mês
And o retorno inclui `sincronizadas` (instâncias enviadas ao Google)
And o mês corrente é o do fuso do app, mesmo com o servidor em UTC (PULSO-TASK-193)
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/reminderRecurrenceJob.test.js` › "gera instância para template sem ocorrência no mês", "usa dia 1 quando diaRecorrencia não informado", "não filtra templates pagos ao buscar a recorrência", "template pago continua gerando instância e a instância copia a hora", "gera a instância do mês corrente no fuso do app com servidor em UTC (BUG-21)"

### Scenario 3b: Instância gerada sincroniza com o Google (BUG-09)
Given um template recorrente de um usuário com o Google Agenda conectado
When o job de recorrência cria a instância do mês
Then a instância é sincronizada e gravada com `googleEventId` e `sincronizado: true`
And se o Google falhar para uma instância, o job continua e ela fica `sincronizado: false` para o resync manual
And a conexão do usuário é consultada uma única vez por execução
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/reminderRecurrenceJob.test.js` › "sincroniza a instância quando o Google está conectado", "falha no Google não interrompe o job e mantém a instância pendente"

### Scenario 4: Não duplicar instância no mês
Given um template que já tem ocorrência na data alvo do mês
When o job de recorrência roda
Then nenhuma instância é criada (`criadas: 0`)
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/reminderRecurrenceJob.test.js` › "pula template quando instância já existe no mês"

### Scenario 5: Repetir a cada N dias até pagar
Given hoje é 15/07/2026 e um lembrete não pago com `repetirCadaDias: 3` vencido em 08/07
When o job de recorrência roda
Then o vencimento avança em passos de 3 dias até passar de hoje (17/07/2026)
And o retorno agregado do job inclui `repeticaoPorDias: { avancados, candidatos }`
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/reminderRecurrenceJob.test.js` › "avança a dataVencimento de um lembrete vencido e não pago até ultrapassar hoje", "executa job recorrente com retorno agregado", "não mexe em nada quando não há lembretes com repetição vencidos"

### Scenario 6: Guardas contra loop infinito
Given lembretes com `repetirCadaDias` 0 ou negativo, ou vencidos há mais passos que o teto
When o job de recorrência roda
Then os inválidos são ignorados com log e os que excedem 10.000 iterações não são atualizados nessa execução
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/reminderRecurrenceJob.test.js` › "ignora lembrete com repetirCadaDias <= 0 em vez de travar em loop infinito", "para de avançar ao atingir o teto de iterações em vez de rodar indefinidamente"

### Scenario 7: Disparo pelo cron protegido (segurança)
Given a rota `GET /api/cron/daily`
When é chamada sem `CRON_SECRET` configurado
Then responde `503` "CRON_SECRET não configurado"
When é chamada com `Authorization` diferente de `Bearer <CRON_SECRET>`
Then responde `401` "Não autorizado"
When o token confere
Then despacha `REMINDER_ALERT` (com outros jobs) e depois `REMINDER_RECURRENCE`, respondendo `200` com `reminders` e `recurringReminders`
- **Evidência:** `Codigo/Pulso/api/tests/unit/middlewares/cronAuthMiddleware.test.js` › "retorna 503 quando segredo não está configurado", "retorna 401 quando bearer token está incorreto", "chama next quando token confere"; `Codigo/Pulso/api/tests/unit/jobs/registry.test.js` › "mantém os horários atuais dos agendadores"; `Codigo/Pulso/api/tests/unit/jobs/reminderAlertJob.test.js` › "executa alertas de lembretes" (⚠️ Lacuna: `cronController.daily` sem teste)
