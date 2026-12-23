# Tasks — Categorias, tags e sugestão automática

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-028 | Categorias, tags e validação recurso×categoria | Seed e CRUD de categorias (nome único por tipo, padrão protegida, em uso protegida, preset `grupoBeneficio`); CRUD de tags com reaproveitamento case-insensitive; regra VA/VR/VT por grupo com fallback por nome; modais de gestão na página e validação espelhada no front. | API / Web | `Codigo/Pulso/api/src/services/categoryService.js`, `Codigo/Pulso/api/src/services/tagService.js`, `Codigo/Pulso/api/src/repositories/tagRepository.js`, `Codigo/Pulso/api/src/utils/recursoCategoriaRules.js`, `Codigo/Pulso/api/src/constants/categoryBeneficioGroups.js`, `Codigo/Pulso/api/src/routes/categoryRoutes.js`, `Codigo/Pulso/api/src/routes/tagRoutes.js`, `Codigo/Pulso/web/src/components/features/categories/CategoryManageModal.jsx`, `Codigo/Pulso/web/src/components/features/categories/CategoryFormModal.jsx`, `Codigo/Pulso/web/src/components/features/tags/TagManageModal.jsx`, `Codigo/Pulso/web/src/utils/transactionValidation.js`, `Codigo/Pulso/web/src/hooks/useTransactionFilterOptions.js` |
| PULSO-TASK-029 | Sugestão automática de categoria (RF-141) | Endpoint `GET /transacoes/sugestao-categoria` que compara a descrição com até 300 descrições recentes do mesmo tipo (Dice sobre bigramas, limiar 0,35, soma de scores por categoria); debounce de 400 ms no formulário, apenas em criação e sem sobrescrever escolha manual. | API / Web | `Codigo/Pulso/api/src/services/categorySuggestionService.js`, `Codigo/Pulso/api/src/utils/categorySuggestionUtils.js`, `Codigo/Pulso/api/src/repositories/transactionRepository.js`, `Codigo/Pulso/web/src/components/features/transactions/TransactionFormModal.jsx`, `Codigo/Pulso/web/src/services/transactionService.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/categoryService.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/categoryService.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/services/categoryService.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/tagService.test.js` | ⚠️ parcial |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/services/categorySuggestionService.test.js`, `Codigo/Pulso/api/tests/unit/utils/categorySuggestionUtils.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/web/tests/unit/services/transactionService.test.js` | ⚠️ parcial |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/utils/recursoCategoriaRules.test.js`, `Codigo/Pulso/web/tests/unit/utils/transactionValidation.test.js` | ✅ coberto |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/services/categoryService.test.js` | ⚠️ parcial |

## Divergências entre card e código
- O card cita `grupoBeneficio=VA` e a task fala em enum "VA, VR, VT, ALIMENTACAO, etc."; o enum real é `ALIMENTACAO`, `COMPRAS`, `TRANSPORTE` (grupo semântico, não o vale). VA aceita ALIMENTACAO ou COMPRAS; VR só ALIMENTACAO; VT só TRANSPORTE.
- A regra vai além do RF-025 (que só proíbe VT em alimentação): também restringe VA e VR, e VT passa a valer **apenas** em Transporte. Categorias custom sem preset ficam incompatíveis com qualquer vale.
- "Tag nome único case-insensitive": na criação a tag existente é reaproveitada (não há erro); na edição não há checagem — a constraint do banco `[usuarioId, nome]` é sensível a maiúsculas/minúsculas.
- `tagRoutes.js` não usa `validateMiddleware` (validação manual só do nome na criação), diferente de `categoryRoutes.js`.
