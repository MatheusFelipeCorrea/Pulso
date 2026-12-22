# Spec BDD — Google Calendar — OAuth e sincronização

## Feature: Integração OAuth com Google Agenda e calendário "Pulso"

### Scenario 1: Conectar o Google Agenda
Given um usuário autenticado sem integração ativa
When chama `GET /api/calendario/google/url`
Then recebe `{ url, redirectUri }` com `state` igual ao seu `usuarioId`
When o Google redireciona para `GET /api/calendario/google/callback?code=...&state=...`
Then os tokens são gravados criptografados em `tokensGoogle`, `googleCalendarAtivo=true` e o email da conta é salvo
And o calendário "Pulso" é criado ou reaproveitado (dono, mesmo nome) e marcado como visível
And a API redireciona para `${FRONTEND_URL}/calendar?google=connected`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/googleCalendarService.test.js` › "gera url de conexão com state do usuário", "processa callback e persiste tokens"; `Codigo/Pulso/api/tests/unit/services/googleCalendarSyncService.test.js` › "garante calendário existente sem recriar"

### Scenario 2: Consultar status da conexão
Given um usuário com ou sem integração
When chama `GET /api/calendario/google/status`
Then recebe `{ conectado: false, email: null }` se não houver integração ativa com tokens
And recebe `{ conectado: true, email }` quando conectado, buscando o email no Google e salvando-o se ainda não existir
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/googleCalendarService.test.js` › "retorna status desconectado quando não há vínculo", "busca email da conta quando não salvo"

### Scenario 3: Sincronizar um lembrete como evento
Given um usuário conectado
When um lembrete é sincronizado
Then é criado um evento no calendário "Pulso" com `summary` = título, início em `horaLembrete` (padrão 10:00) no fuso do app, fim 1 h depois, descrição com categoria e valor
And o popup usa a antecedência em minutos (`ANTECEDENCIA_MINUTOS`)
And se o lembrete já tem `googleEventId` o evento é atualizado; se o Google responder `404`/`410`, o evento é recriado
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/googleCalendarSyncService.test.js` › "sincroniza lembrete criando evento quando não existe"; `Codigo/Pulso/api/tests/unit/utils/reminderAntecedencia.test.js` › "expõe minutos de antecedência corretos" (⚠️ Lacuna: update e recriação em 404 sem teste)

### Scenario 4: Resync em lote de lembretes pendentes
Given um usuário conectado com lembretes não pagos sem `googleEventId` ou com `sincronizado=false`
When chama `GET /api/calendario/google/sync/pendentes`
Then recebe `{ futuros, todos, futurosNaoPagos, todosNaoPagos }`
When chama `POST /api/calendario/google/sync` com `escopo` (`futuros` padrão, `futuros_nao_pagos` ou `todos`)
Then cada lembrete do escopo é sincronizado e gravado com `googleEventId` e `sincronizado: true`
And a resposta `200` traz `{ sincronizados, total, escopo, erros? }`; sem pendências retorna `{ sincronizados: 0, total: 0, escopo }`
And, após exportar, a API tenta importar alterações do Google (falha na importação é ignorada)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/googleCalendarSyncService.test.js` › "conta pendências de sincronização", "sincroniza pendentes e persiste googleEventId", "sincronizarPendentes retorna zero quando nada pendente"

### Scenario 5: Importar alterações do Google (RF-058b)
Given um usuário conectado com lembretes não pagos vinculados a eventos
And o título ou a data de um evento foi alterado no Google
When o mês do calendário é aberto ou o resync manual é executado
Then o lembrete correspondente recebe o novo título e/ou data e `sincronizado: true`
And, se o usuário não estiver conectado, retorna `{ atualizados: 0, verificados: 0 }` sem chamar o Google
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/googleCalendarSyncService.test.js` › "importarAlteracoesDoGoogle retorna zero quando desconectado" (⚠️ Lacuna: caminho que atualiza título/data sem teste)

### Scenario 6: Desconectar o Google Agenda (RF-057)
Given um usuário com integração ativa
When chama `POST /api/calendario/google/desconectar`
Then o calendário "Pulso" é excluído no Google (404/410 ignorados)
And todos os lembretes do usuário ficam com `sincronizado: false` e `googleEventId: null`
And o token é revogado no Google (falha de revogação é ignorada) e a config fica com `googleCalendarAtivo: false`, `googleCalendarId` e `googleCalendarEmail` nulos
And a API responde `204`; sem integração ativa, não faz nada
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/googleCalendarService.test.js` › "desconecta limpando vínculo e lembretes"; `Codigo/Pulso/api/tests/unit/services/googleCalendarSyncService.test.js` › "remove calendário pulso quando existe"

### Scenario 7: Erros do Google e usuário desconectado
Given um usuário sem integração ativa
When chama `POST /api/calendario/google/sync`
Then a API responde `400` "Conecte o Google Agenda para sincronizar lembretes."
And erros do Google são traduzidos: escopo insuficiente → `400` "Reconecte o Google Agenda para autorizar a sincronização com o calendário Pulso."; `401`/`invalid_grant` → `401` "Sessão do Google expirada. Reconecte o Google Agenda."; `403` → `403` "Sem permissão no Google Agenda. Reconecte sua conta Google."
And se nenhum lembrete do lote sincronizar, responde `400` "Não foi possível sincronizar os lembretes: <motivo>"
And o callback sem `code` ou `state` responde `400` "Autorização do Google inválida"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/googleCalendarSyncService.test.js` › "sincronizarPendentes falha quando usuário não conectado" (⚠️ Lacuna: `mapGoogleError` e callback inválido sem teste)

### Scenario 8: Tokens em repouso e proteção do callback (segurança)
Given tokens OAuth do Google
When são persistidos
Then são gravados como envelope `{ __enc: 1, iv, tag, data }` (AES-256-GCM, IV aleatório) com a chave `GOOGLE_TOKENS_ENCRYPTION_KEY` (32 bytes hex), e um envelope adulterado falha ao descriptografar
And tokens legados em texto puro continuam legíveis
And todas as rotas `/api/calendario/google/*`, exceto o callback, exigem access token válido (`401`)
And o callback é público e confia no `state` (= `usuarioId`) sem assinatura ou nonce
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/googleTokenCrypto.test.js` › "criptografa e descriptografa mantendo os dados originais", "gera um IV diferente a cada chamada (mesmo texto claro, ciphertext distinto)", "rejeita descriptografar um envelope adulterado (authTag inválido)", "mantém compatibilidade com tokens legados salvos em texto puro (sem envelope)" (⚠️ Lacuna: proteção do callback/`state` sem teste e sem mecanismo anti-CSRF)
