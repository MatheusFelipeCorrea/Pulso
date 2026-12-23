# Spec BDD — QA — testes de lembretes

## Feature: Suítes de regressão do módulo de lembretes e calendário

### Scenario 1: Regressão do CRUD de lembretes no service
Given a suíte `reminderService` com repository e sync Google mockados
When roda
Then garante listagem do mês, criação sem sync, edição com desligamento do sync, exclusão com remoção do evento, próximos vencimentos, marcar pago removendo o evento, normalização de recorrência e `404` para lembrete inexistente
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` › "lista lembretes do mês", "cria lembrete sem sincronizar Google", "atualiza lembrete e remove sync ao desativar sincronização", "remove lembrete e evento google quando vinculado", "marca lembrete como pago removendo evento google", "rejeita atualização para lembrete inexistente"

### Scenario 2: Regra RN-097 protegida
Given o Google desconectado ou a chamada de sync falhando
When a suíte cria um lembrete com `sincronizarGoogle: true`
Then garante que o lembrete é preservado com `sincronizado: false` e que não há exclusão
And garante que, na edição, uma falha de sync marca `sincronizado: false` e propaga o erro
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/reminderService.test.js` › "preserva lembrete quando sync falha (RF-058b)", "preserva lembrete quando Google não está conectado (RF-058b)", "reverte sync parcial quando atualização com Google falha"

### Scenario 3: OAuth, sync Google e criptografia de tokens
Given as suítes de Google com `@googleapis/*` e Prisma mockados
When rodam
Then garantem status conectado/desconectado, URL com `state`, callback persistindo tokens, desconexão, criação/reuso do calendário "Pulso", criação de evento, contagem e resync de pendentes, remoção tolerante a `404` e round-trip AES-256-GCM com detecção de adulteração
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/googleCalendarService.test.js` › "processa callback e persiste tokens", "desconecta limpando vínculo e lembretes"; `Codigo/Pulso/api/tests/unit/services/googleCalendarSyncService.test.js` › "sincroniza lembrete criando evento quando não existe", "sincroniza pendentes e persiste googleEventId", "remove evento ignora 404 do Google"; `Codigo/Pulso/api/tests/unit/utils/googleTokenCrypto.test.js` › "rejeita descriptografar um envelope adulterado (authTag inválido)"; `Codigo/Pulso/api/tests/unit/utils/googleOAuth.test.js` › "cria OAuth2Client com credenciais e redirectUri"

### Scenario 4: Alertas e recorrência
Given as suítes de jobs com Prisma e relógio controlados (`jest.useFakeTimers`)
When rodam
Then garantem a notificação só na data de alerta, a geração de instância mensal sem duplicar, o avanço por N dias e as guardas contra `repetirCadaDias <= 0` e o teto de 10.000 iterações
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/reminderAlertService.test.js` › "cria notificações só para lembretes da data de alerta", "calcula data de alerta por antecedência %s", "não duplica a notificação de um lembrete já avisado na data de alerta" (PULSO-TASK-228); `Codigo/Pulso/api/tests/unit/jobs/reminderAlertJob.test.js` › "executa alertas de lembretes"; `Codigo/Pulso/api/tests/unit/jobs/reminderRecurrenceJob.test.js` › "gera instância para template sem ocorrência no mês", "pula template quando instância já existe no mês", "ignora lembrete com repetirCadaDias <= 0 em vez de travar em loop infinito", "para de avançar ao atingir o teto de iterações em vez de rodar indefinidamente"

### Scenario 5: Visão do calendário e utilitários
Given as suítes de calendário e utilitários
When rodam
Then garantem resumo/marcadores do mês, totais do dia, `400` para data inválida, transferência fora de despesa, DTO com labels e mapas de antecedência
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/calendarService.test.js` › "monta visão mensal com resumo e marcadores", "retorna detalhe do dia com totais", "rejeita data inválida no detalhe do dia"; `Codigo/Pulso/api/tests/unit/utils/reminderMapper.test.js` › "mapLembrete mapeia campos com labels de antecedência e categoria"; `Codigo/Pulso/api/tests/unit/utils/reminderAntecedencia.test.js` › "expõe dias de antecedência corretos"

### Scenario 6: Contratos HTTP do web
Given as suítes Vitest do web com `api.js` mockado
When rodam
Then garantem URLs, métodos, corpo (`{ escopo: "futuros" }` por padrão) e repasse de `signal` dos services de lembretes e calendário
And garantem `reminderHasPayment` e os rótulos "Marcar pago"/"Marcar feito"
- **Evidência:** `Codigo/Pulso/web/tests/unit/services/reminderService.test.js` › "lista lembretes com e sem mes", "cria, atualiza, exclui e marca lembrete como pago"; `Codigo/Pulso/web/tests/unit/services/calendarService.test.js` › "obtem visoes e status do calendario", "desconecta e sincroniza Google"; `Codigo/Pulso/web/tests/unit/utils/reminderUtils.test.js` › "identifica lembretes com valor monetário válido", "retorna labels corretos para marcar lembretes"

### Scenario 7: Pontos não cobertos pela suíte
Given a matriz de testes entregue
When se procura cobertura de import Google com alteração, `mapGoogleError`, rotas/validação Zod de `/api/lembretes` e `/api/calendario`, isolamento por usuário em `/pagar` e `DELETE`, callback OAuth/`state` e componentes React do calendário
Then não há teste automatizado para esses pontos
- **Evidência:** ⚠️ Lacuna: sem teste automatizado (lacunas detalhadas nas specs PULSO-FEAT-030 a PULSO-FEAT-034)
