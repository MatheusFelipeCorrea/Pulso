# Tasks — QA — testes de grupos

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-092 | QA — testes unitários e E2E de grupos | 3 testes de `grupoService` na API (código e modo de divisão), 3 de storage de imagem; no web, 1 de client, 2 de saldos RF-095 e 5 de convite; 3 testes Playwright (2 condicionados a `E2E_API_READY`). | Testes | `Codigo/Pulso/api/tests/unit/services/grupoService.test.js`, `Codigo/Pulso/api/tests/unit/services/grupoImageStorageService.test.js`, `Codigo/Pulso/web/tests/unit/services/grupoService.test.js`, `Codigo/Pulso/web/tests/unit/utils/groupDetailUtils.test.js`, `Codigo/Pulso/web/tests/unit/utils/groupInvite.test.js`, `Codigo/Pulso/web/e2e/groups.spec.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/grupoService.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/grupoService.test.js`, `Codigo/Pulso/web/tests/unit/services/grupoService.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/services/grupoImageStorageService.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/web/tests/unit/utils/groupDetailUtils.test.js` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/web/tests/unit/utils/groupInvite.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/web/e2e/groups.spec.js` | ⚠️ parcial (2 de 3 testes pulados sem `E2E_API_READY`) |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/services/grupoService.fluxos.test.js`, `Codigo/Pulso/web/tests/unit/components/joinGroupModal.test.jsx` | ✅ coberto |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/services/grupoService.fluxos.test.js` | ✅ coberto |
| Scenario 9 | `Codigo/Pulso/api/tests/unit/services/grupoService.fluxos.test.js`, `Codigo/Pulso/api/tests/unit/repositories/grupoRepository.criarAporte.test.js` | ✅ coberto |
| Scenario 10 | `Codigo/Pulso/api/tests/unit/services/grupoService.fluxos.test.js`, `Codigo/Pulso/web/tests/unit/utils/groupDetailUtils.test.js` | ✅ coberto |

## Divergências entre card e código
- ~~A task prometia cobrir "CRUD, entrar, membros, metas" em `api/tests/unit/services/grupoService.test.js`, mas o arquivo só testa normalização do código e modo de divisão. Ficam sem teste: criação (ADMIN automático), entrar/preview, rate limit, sair (RN-113), remover/alterar papel, viagem, pretensões, metas (limite de 5 e auto-conclusão RN-119), chat e notificações.~~ ✅ Corrigido em PULSO-TASK-227 (`grupoService.fluxos.test.js`: criação, entrada por código, sair, remover/alterar papel, metas, aportes, chat e avisos ao grupo). Seguem sem teste unitário: rate limit de convites e pretensões da viagem.
- ~~Não há testes de rotas/integração HTTP de `/api/grupos` (permissões 401/403/404).~~ ✅ Corrigido em PULSO-TASK-226 (`tests/integration/authIsolation.test.js`: 401 e 404 para não membro; 403 segue coberto no service).
- ~~Nenhum teste exercita `criarAporte` até a conclusão, o que deixou passar o provável bug do campo `concluidaEm` inexistente em `MetaGrupo` (ver PULSO-FEAT-042).~~ ✅ Corrigido em PULSO-TASK-180 (`grupoRepository.criarAporte.test.js`); o fluxo do service com notificação foi coberto na PULSO-TASK-227.
- ~~Os testes de `mesclarMensagensChat` e do `JoinGroupModal` não existem.~~ ✅ Corrigido em PULSO-TASK-227.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-227 (TST-02) — Escrever os testes prometidos pelas features de QA — ✅ corrigido: `grupoService.fluxos.test.js` (criação, entrada por código, membros, metas, aportes e chat), `joinGroupModal.test.jsx` e `mesclarMensagensChat` em `groupDetailUtils.test.js` (Scenarios 7 a 10).
