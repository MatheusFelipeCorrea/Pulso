# Tasks — Metas compartilhadas e aportes

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-087 | Backend — metas grupo e aportes | Models `MetaGrupo`/`AporteMetaGrupo`; criação em lote com limite de 5 ativas (pré-checagem no service + recontagem em transação `Serializable`); aporte transacional que soma os aportes, conclui a meta e dispara `notificarMetaGrupoAtingida`. | API / Banco | `Codigo/Pulso/api/src/services/grupoService.js`, `Codigo/Pulso/api/src/repositories/grupoRepository.js`, `Codigo/Pulso/api/src/utils/grupoMapper.js`, `Codigo/Pulso/api/src/services/grupoNotificationService.js`, `Codigo/Pulso/api/prisma/schema.prisma` |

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
- **Provável bug na RN-119:** `criarAporte` (`Codigo/Pulso/api/src/repositories/grupoRepository.js`) grava `concluidaEm` em `metaGrupo.update`, mas `MetaGrupo` (`Codigo/Pulso/api/prisma/schema.prisma`) não tem essa coluna (ela existe só em `Meta`, a meta pessoal). Pela leitura do código, o aporte que atinge o alvo é rejeitado e revertido, então a meta nunca conclui e `META_ATINGIDA` não é enviada. Não foi executado para confirmar.
- RN-114 cita o admin como gestor da meta do grupo, mas qualquer membro pode criar metas.
- A transação de aporte não usa isolamento `Serializable`. Dois aportes simultâneos que cruzem o alvo podem, em tese, gerar dupla notificação `META_ATINGIDA` (não há teste).
- PULSO-TASK-092 previa testes de metas em `grupoService.test.js`, mas a suíte não cobre metas nem aportes.
