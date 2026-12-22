# Tasks — Chat e notificações de grupo

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-088 | Backend — chat e grupoNotificationService | Model `MensagemChatGrupo`, `listarMensagens` (paginação desc + reverse, limite ≤ 50) e `enviarMensagem` com checagem de membro; `grupoNotificationService` com `notificarGrupoAtividade` (exclui o autor), `notificarExclusaoGrupo` e `notificarMetaGrupoAtingida` (todos os membros). | API / Banco | `Codigo/Pulso/api/src/services/grupoService.js`, `Codigo/Pulso/api/src/repositories/grupoRepository.js`, `Codigo/Pulso/api/src/services/grupoNotificationService.js`, `Codigo/Pulso/api/src/schemas/grupoSchemas.js`, `Codigo/Pulso/web/src/pages/GroupDetailPage.jsx` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | — | ⚠️ lacuna |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | — | ⚠️ lacuna |

## Divergências entre card e código
- Além dos eventos do card, também são notificados: a alteração de papel ("agora é administrador" / "não é mais administrador") e a desvinculação da viagem.
- `POST /mensagens` responde com o detalhe completo do grupo (inclui as últimas 100 mensagens), não apenas com a mensagem criada.
- Desde o PULSO-EPIC-014, o polling de ~3 s do chat e o de ~30 s do detalhe só rodam quando o Socket.IO não está conectado (fallback). Esta spec descreve o comportamento definido no EPIC-008.
