# Tasks — Rateio igual e personalizado

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-119 | Backend — expenseSplitUtils (centavos) | `splitEqual` (floor em centavos + resto distribuído nos primeiros índices, com `roundMoney`) e `validarSomaPersonalizada` (soma em centavos === total). Usados por `construirParticipantes`, que também valida nomes, valores > 0 e `pagoPor`. | API | `Codigo/Pulso/api/src/utils/expenseSplitUtils.js`, `Codigo/Pulso/api/src/services/expenseSplitService.js`, `Codigo/Pulso/api/src/schemas/expenseSplitSchemas.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js`, `Codigo/Pulso/api/tests/unit/utils/expenseSplitUtils.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/utils/expenseSplitUtils.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js`, `Codigo/Pulso/api/tests/unit/utils/expenseSplitUtils.test.js` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js`, `Codigo/Pulso/api/tests/unit/utils/expenseSplitUtils.test.js` | ✅ coberto |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` | ✅ coberto |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` | ✅ coberto |

## Divergências entre card e código
- O nome reservado só é checado com acento (`"você"`): um participante chamado "Voce" é aceito, mas nunca pode ser escolhido como pagador, porque `pagoPor` "VOCE" (qualquer caixa) sempre resolve para o organizador.
- Com valor ≤ 0 enviado pela API, quem barra é o `positive()` do Zod (mensagem padrão do Zod, não a do service); a mensagem "Todo participante precisa de um valor maior que zero" só aparece se o service for chamado fora da rota.
