# Tasks — Observabilidade, documentação e testes de contrato da mensageria

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-166 | Backend e Docs — health da mensageria, diagramas e Postman | `GET /api/health` passa a informar `broker` (`messaging.getStatus()`) e `websocket` (`getSocketStatus()`), sempre `200`; teste de integração do health; `Hospedagem.md` e diagramas de implantação/sequência atualizados com CloudAMQP e WebSocket. | API / Testes / Docs | `Codigo/Pulso/api/src/routes/healthRoutes.js`, `Codigo/Pulso/api/tests/integration/health.test.js`, `Documentacao/02-Engenharia/Deploy/Hospedagem.md`, `Documentacao/04-Diagramas/Diagrama de Implantação/pulso-implantacao.puml`, `Documentacao/04-Diagramas/Diagrama de Sequência/pulso-sequencia.puml` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/integration/health.test.js` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/integration/health.test.js` | ✅ coberto |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/messaging/publisher.test.js`, `Codigo/Pulso/api/tests/integration/jobs-queue.test.js`, `Codigo/Pulso/api/tests/unit/messaging/events.test.js` | ✅ coberto |
| Scenario 5 | — | ⚠️ lacuna (documentação) |
| Scenario 6 | — | ⚠️ lacuna (coleção fora do repo) |

## Divergências entre card e código
- O card fala em `broker: up|down|disabled`; o código também pode retornar `connecting` (a `Hospedagem.md` já documenta os quatro valores).
- O campo de conexões no JSON é `websocket.conexoes` (e `websocket.status`), não um número solto.
- A coleção Postman citada pela task não está versionada no repositório; o "teste de contrato" do 401 em rotas protegidas não tem equivalente automatizado ligado a esta feature.
