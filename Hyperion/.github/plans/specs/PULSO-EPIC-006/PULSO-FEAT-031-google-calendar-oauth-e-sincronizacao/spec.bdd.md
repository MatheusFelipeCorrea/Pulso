# Spec BDD — Google Calendar — OAuth e sincronização

## Feature: Integração OAuth com Google Agenda e calendário "Pulso"

### Scenario 1: Conectar o Google Agenda
Given um usuário autenticado sem integração ativa
When chama `GET /api/calendario/google/url`
Then recebe `{ url, redirectUri }` com `state` assinado (HMAC derivado do `JWT_SECRET`), com nonce, validade de 10 minutos e vinculado ao seu `usuarioId` — o id não vai em claro
When o Google redireciona para `GET /api/calendario/google/callback?code=...&state=...`
Then o `state` é validado e consumido, e os tokens são gravados criptografados em `tokensGoogle`, `googleCalendarAtivo=true` e o email da conta é salvo
And o calendário "Pulso" é criado ou reaproveitado (dono, mesmo nome) e marcado como visível
And a API redireciona para `${FRONTEND_URL}/calendar?google=connected`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/googleCalendarService.test.js` › "gera url de conexão com state assinado (sem o id em claro)", "aceita state válido e devolve o usuário que iniciou o fluxo", "processa callback e persiste tokens"; `Codigo/Pulso/api/tests/unit/controllers/calendarController.test.js` › "vincula o usuário do state válido e redireciona com sucesso"; `Codigo/Pulso/api/tests/unit/services/googleCalendarSyncService.test.js` › "garante calendário existente sem recriar"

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
And o token é revogado no Google (falha de revogação, inclusive tokens ilegíveis, é ignorada) e a config fica com `googleCalendarAtivo: false`, `googleCalendarId`, `googleCalendarEmail` e `tokensGoogle` nulos
And a API responde `204`; sem integração ativa, apenas apaga `tokensGoogle` que tenham sobrado de desconexões antigas
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/googleCalendarService.test.js` › "desconecta limpando vínculo e lembretes", "zera tokensGoogle ao desconectar", "zera tokensGoogle mesmo se os tokens não puderem ser lidos para revogar", "limpa tokens que ficaram de desconexões antigas", "não faz nada sem integração nem tokens"; `Codigo/Pulso/api/tests/unit/services/googleCalendarSyncService.test.js` › "remove calendário pulso quando existe"

### Scenario 7: Erros do Google e usuário desconectado
Given um usuário sem integração ativa
When chama `POST /api/calendario/google/sync`
Then a API responde `400` "Conecte o Google Agenda para sincronizar lembretes."
And erros do Google são traduzidos: escopo insuficiente → `400` "Reconecte o Google Agenda para autorizar a sincronização com o calendário Pulso."; `401`/`invalid_grant` → `401` "Sessão do Google expirada. Reconecte o Google Agenda."; `403` → `403` "Sem permissão no Google Agenda. Reconecte sua conta Google."
And se nenhum lembrete do lote sincronizar, responde `400` "Não foi possível sincronizar os lembretes: <motivo>"
And qualquer falha no callback (erro devolvido pelo Google, `state` inválido ou `code` rejeitado) redireciona para `${FRONTEND_URL}/calendar?google=error` em vez de devolver JSON
And a tela de Calendário, ao abrir com `google=error`, mostra uma única vez o toast de erro "Não foi possível conectar ao Google Agenda. Tente novamente." e remove o parâmetro da URL (`replace`, sem nova entrada no histórico), mantendo os demais parâmetros
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/googleCalendarSyncService.test.js` › "sincronizarPendentes falha quando usuário não conectado"; `Codigo/Pulso/api/tests/unit/controllers/calendarController.test.js` › "erro devolvido pelo Google redireciona com falha sem consumir o state", "falha na troca do code redireciona com falha"; `Codigo/Pulso/web/tests/unit/pages/calendarPage.test.jsx` › "mostra um único toast de erro e limpa o parâmetro google da URL", "não mostra o aviso de falha sem o parâmetro" (⚠️ Lacuna: `mapGoogleError` sem teste)

### Scenario 8: Tokens em repouso e proteção do callback (segurança)
Given tokens OAuth do Google
When são persistidos
Then são gravados como envelope `{ __enc: 1, iv, tag, data }` (AES-256-GCM, IV aleatório) com a chave `GOOGLE_TOKENS_ENCRYPTION_KEY` (32 bytes hex), e um envelope adulterado falha ao descriptografar
And tokens legados em texto puro continuam legíveis
And todas as rotas `/api/calendario/google/*`, exceto o callback, exigem access token válido (`401`)
And o callback é público, mas só vincula a conta ao usuário do `state` assinado gerado em `/google/url`
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/googleTokenCrypto.test.js` › "criptografa e descriptografa mantendo os dados originais", "gera um IV diferente a cada chamada (mesmo texto claro, ciphertext distinto)", "rejeita descriptografar um envelope adulterado (authTag inválido)", "mantém compatibilidade com tokens legados salvos em texto puro (sem envelope)"

### Scenario 9: `state` forjado, expirado ou reutilizado no callback (SEC-01)
Given um atacante que conhece o `usuarioId` da vítima
When conclui o fluxo do Google e chama o callback com `state` igual ao id em claro, com payload adulterado, expirado (mais de 10 minutos) ou já consumido (em qualquer instância da API, inclusive antes de um restart)
Then o `state` é rejeitado e nenhuma conta Google é vinculada
And o consumo do nonce é gravado como hash SHA-256 na tabela `codigos_uso_unico`; violação da PK (`P2002`) indica que outra chamada já usou o `state`
And se o banco falhar por outro motivo, o callback segue com o controle de uso único em memória da instância e um aviso no log
And a API redireciona para `${FRONTEND_URL}/calendar?google=error`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/googleCalendarService.test.js` › "rejeita state forjado com o id em claro", "rejeita state com payload adulterado", "rejeita state ausente", "rejeita state reutilizado", "rejeita state expirado", "rejeita state já usado em outra instância (P2002 no banco) e não grava o nonce em claro", "aceita o state quando o banco falha (fallback em memória) e ainda bloqueia o reuso"; `Codigo/Pulso/api/tests/unit/controllers/calendarController.test.js` › "state forjado não vincula e redireciona com falha", "state já consumido (rejeição assíncrona do banco) não vincula e redireciona com falha"; `Codigo/Pulso/api/tests/unit/services/codigoUsoUnicoService.test.js`
