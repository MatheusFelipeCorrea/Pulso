# Tasks — Backend — API de moedas

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-050 | Backend — moedaService, provider e rotas | Catálogo com `DEFAULT_FAVORITES` (USD, EUR, GBP, ARS); provider AwesomeAPI com cache em memória de 5 min e fallback Frankfurter (cotação e histórico); service com cotações, conversão via BRL, histórico com ponto ao vivo e favoritas (limite 8, P2002 → 409); rotas autenticadas com validação Zod. | API | `Codigo/Pulso/api/src/constants/currencyCatalog.js`, `Codigo/Pulso/api/src/providers/awesomeApiProvider.js`, `Codigo/Pulso/api/src/repositories/moedaFavoritaRepository.js`, `Codigo/Pulso/api/src/services/moedaService.js`, `Codigo/Pulso/api/src/controllers/moedaController.js`, `Codigo/Pulso/api/src/routes/moedaRoutes.js`, `Codigo/Pulso/api/src/schemas/moedaSchemas.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/moedaService.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/moedaService.test.js` | ⚠️ parcial (par cruzado e mesma moeda sem teste) |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/services/moedaService.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/moedaService.test.js` | ✅ coberto |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/services/moedaFavoritaLimite.test.js` | ⚠️ parcial (moeda inválida sem teste) |
| Scenario 6b | `Codigo/Pulso/api/tests/unit/services/moedaFavoritaLimite.test.js` | ✅ coberto |
| Scenario 7 | — | ⚠️ lacuna |
| Scenario 8 | — | ⚠️ lacuna |

## Divergências entre card e código
- O limite de 8 favoritas retorna `400` (o card só cita o `409` de duplicidade). ✅ Corrigido (PULSO-TASK-216): ~~A checagem é `count` + `create` sem transação: duas requisições concorrentes podem ultrapassar 8.~~
- O `awesomeApiProvider` não tem teste unitário próprio (cache de 5 min e fallback Frankfurter não são verificados automaticamente).
- A persistência de `MoedaFavorita` (`@@unique([usuarioId, codigo])`) foi modelada na PULSO-TASK-049, que pertence à PULSO-FEAT-024.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-216 (BUG-15d) — Garantir o limite de 8 moedas favoritas sob concorrência — ✅ corrigido: `moedaFavoritaRepository.criarComLimite` conta e cria na mesma transação `Serializable` (repete P2034 até 3 vezes; persistindo, `409`), sem mudança de schema.
