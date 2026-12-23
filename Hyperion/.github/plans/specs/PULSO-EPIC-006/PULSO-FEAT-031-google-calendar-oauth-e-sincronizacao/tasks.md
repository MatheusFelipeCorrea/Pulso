# Tasks — Google Calendar — OAuth e sincronização

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-065 | Backend — googleCalendarService OAuth | `obterStatus` (com busca/salvamento do email), `obterUrlConexao` (escopos `calendar` + `userinfo.email`, `state=usuarioId`), `processarCallback` (tokens criptografados + garantir calendário) e `desconectar` (remove calendário, desvincula lembretes, revoga token); cliente OAuth e criptografia AES-256-GCM. | API / Integração | `Codigo/Pulso/api/src/services/googleCalendarService.js`, `Codigo/Pulso/api/src/utils/googleOAuth.js`, `Codigo/Pulso/api/src/utils/googleTokenCrypto.js`, `Codigo/Pulso/api/src/controllers/calendarController.js`, `Codigo/Pulso/api/src/routes/calendarRoutes.js` |
| PULSO-TASK-066 | Backend — googleCalendarSyncService | `garantirCalendarioPulso`, `buildEventBody` (hora + popup por antecedência), `sincronizarLembrete` (update/insert, recria em 404/410), `contarPendentesSync`, `sincronizarPendentes` por escopo, `importarAlteracoesDoGoogle` (título/data), `removerEventoLembrete`, `removerCalendarioPulso`, `mapGoogleError` e persistência de token renovado. | API / Integração | `Codigo/Pulso/api/src/services/googleCalendarSyncService.js`, `Codigo/Pulso/api/src/schemas/reminderSchemas.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/googleCalendarService.test.js`, `Codigo/Pulso/api/tests/unit/services/googleCalendarSyncService.test.js` | ✅ coberto (redirect do controller sem teste) |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/googleCalendarService.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/services/googleCalendarSyncService.test.js`, `Codigo/Pulso/api/tests/unit/utils/reminderAntecedencia.test.js` | ⚠️ parcial (update/recriação em 404 sem teste) |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/googleCalendarSyncService.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/googleCalendarSyncService.test.js` | ⚠️ parcial (só o caso desconectado) |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/services/googleCalendarService.test.js`, `Codigo/Pulso/api/tests/unit/services/googleCalendarSyncService.test.js` | ✅ coberto |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/services/googleCalendarSyncService.test.js`, `Codigo/Pulso/api/tests/unit/controllers/calendarController.test.js`, `Codigo/Pulso/web/tests/unit/pages/calendarPage.test.jsx` | ⚠️ parcial (`mapGoogleError` sem teste) |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/utils/googleTokenCrypto.test.js` | ✅ coberto |
| Scenario 9 | `Codigo/Pulso/api/tests/unit/services/googleCalendarService.test.js`, `Codigo/Pulso/api/tests/unit/controllers/calendarController.test.js` | ✅ coberto |

## Divergências entre card e código
- ~~**Segurança:** o `state` do OAuth é o `usuarioId` em claro e o callback é público (sem `authMiddleware`). Não há nonce, assinatura nem vínculo com a sessão.~~ ✅ Corrigido em PULSO-TASK-171: `state` assinado, com nonce, validade de 10 minutos e uso único (persistido no banco desde a PULSO-TASK-232).
- ~~O card diz "Revoga; limpa tokens": `desconectar` revoga no Google, mas não zera `tokensGoogle`. O envelope criptografado fica no banco e `estaConectado` passa a depender só de `googleCalendarAtivo=false`.~~ ✅ Corrigido em PULSO-TASK-172: `tokensGoogle` é zerado ao desconectar.
- A task diz "opcionalmente remove calendário Pulso", mas o código sempre exclui o calendário "Pulso" no Google ao desconectar.
- ~~Erros no callback (ex.: `code` inválido) seguem para o handler de erro e devolvem JSON na aba do navegador, em vez de redirecionar ao front com um status de falha.~~ ✅ Corrigido em PULSO-TASK-171: redireciona para `/calendar?google=error`; desde a PULSO-TASK-233 o front mostra toast de erro para esse status e limpa o parâmetro.
- O escopo `futuros_nao_pagos` existe na API (inclui lembretes já sincronizados), mas não é usado pela UI.
- A importação (RF-058b) cobre no máximo 250 eventos, na janela de −90 a +365 dias.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-171 (SEC-01) — Corrigir CSRF na vinculação do Google Agenda — ✅ corrigido: o `state` passou a ser assinado (HMAC com chave derivada do `JWT_SECRET`), com nonce, validade de 10 minutos e uso único (controle em memória); o callback rejeita `state` inválido/expirado/reutilizado e redireciona ao front com `google=error`.
- PULSO-TASK-172 (SEC-10) — Apagar os tokens do Google ao desconectar a agenda — ✅ corrigido: `desconectar` grava `tokensGoogle` como `NULL` (também quando a revogação falha ou os tokens estão ilegíveis) e limpa tokens que sobraram de desconexões antigas.
- PULSO-TASK-232 — Persistir no banco o uso único do state OAuth e do exchange code — ✅ corrigido: o nonce do `state` consumido passa a ser gravado (hash SHA-256) na tabela `codigos_uso_unico` via `codigoUsoUnicoService`; `P2002` rejeita o reuso entre instâncias e após restart, e o controle em memória ficou só como fallback quando o banco falha.
- PULSO-TASK-233 — Avisar no front quando o login/conexão com o Google falha — ✅ corrigido: a `CalendarPage` lê `google=error`, mostra o toast "Não foi possível conectar ao Google Agenda. Tente novamente." uma única vez e remove o parâmetro da URL com `replace`.
