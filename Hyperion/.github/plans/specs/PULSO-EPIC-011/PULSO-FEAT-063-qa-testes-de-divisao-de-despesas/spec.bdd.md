# Spec BDD — QA — testes de divisão de despesas

## Feature: O que a suíte de testes do módulo garante

### Scenario 1: Rateio em centavos é determinístico (API e Web)
Given as funções `splitEqual` e `validarSomaPersonalizada` da API e do Web
When a suíte roda
Then fica garantido que 100 ÷ 3 = `[33.34, 33.33, 33.33]`, que a soma das partes nunca perde centavos e que 0,1 + 0,2 = 0,3 é aceito como soma válida
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/expenseSplitUtils.test.js` › "expenseSplitUtils" › "splitEqual", "validarSomaPersonalizada"; `Codigo/Pulso/web/tests/unit/utils/expenseSplitUtils.test.js` › "expenseSplitUtils" › "splitEqual", "validarSomaPersonalizada"

### Scenario 2: Mapeamento do DTO
Given um registro Prisma de divisão com valores `Decimal` em string
When `mapDivisao`/`mapParticipante` são aplicados
Then valores viram número, o organizador sempre aparece como "Você", nomes são formatados e `pagador` é o participante com `pagouAConta` (ou `null`)
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/expenseSplitMapper.test.js` › "expenseSplitMapper" › "mapParticipante", "mapDivisao"

### Scenario 3: Regras de criação e edição
Given o `expenseSplitService` com repository e `reminderService` mockados
When a suíte roda
Then ficam garantidos: organizador incluído e pagador nascendo `PAGO`; rejeição (`400`) de lista vazia, nomes duplicados, "Você" como participante, `pagoPor` inexistente e soma personalizada errada; bloqueio de edição de quitada, de `valorTotal` sem participantes e de troca de participantes com pagamento manual
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "criarDivisao", "excluirDivisao / editarDivisao"

### Scenario 4: Ciclo de pagamento e saldo
Given o `expenseSplitService` mockado
When a suíte roda
Then ficam garantidos: quitação automática quando todos pagam, reabertura ao desmarcar, rejeição de pagar quem pagou a conta e o cálculo de `meDevem`/`euDevo`/`saldo`/`possuiDivisoes`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "marcarParticipantePago / desmarcarParticipantePago", "calcularResumo"

### Scenario 5: Lembrete de cobrança e exclusão
Given o `expenseSplitService` mockado
When a suíte roda
Then ficam garantidos: um lembrete para N pendentes com título e valor somado; rejeição de lista vazia, de quem já pagou e de duplicidade; cancelamento só quando todos os cobertos quitam; remoção dos lembretes antes de excluir; bloqueio de exclusão de quitada
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "criarLembreteCobranca", "marcarParticipantePago / desmarcarParticipantePago", "excluirDivisao / editarDivisao"

### Scenario 6: Job de retenção
Given o repository mockado retornando 3 exclusões
When `runExpenseSplitCleanupJob` roda
Then retorna `{ removidas: 3 }` e chama `excluirQuitadasAntigas(180)`
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/expenseSplitCleanupJob.test.js` › "expenseSplitCleanupJob" › "remove divisões quitadas antigas"

### Scenario 7: Helpers de UI
Given os helpers `getParticipantesVisiveis` e `getPagador` do Web
When a suíte roda
Then fica garantido que quem pagou a conta sai da lista visível do card e que o pagador é obtido de `divisao.pagador` ou derivado dos participantes
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/expenseSplitUtils.test.js` › "getParticipantesVisiveis", "getPagador"

### Scenario 8: Autenticação, isolamento por usuário e telas (não coberto)
Given as rotas `/api/divisoes` e os componentes React do módulo
When a suíte roda
Then nada verifica `401` sem sessão, `404` para divisão/participante de outro usuário, mensagens dos schemas Zod, headers de paginação nem o comportamento das telas
- **Evidência:** ⚠️ Lacuna: sem teste automatizado de rotas, controller, repository ou componentes
