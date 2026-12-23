# QA — testes de metas

- **Card:** PULSO-FEAT-022 · **Épico:** PULSO-EPIC-004 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** nenhum citado no card (regressão de RF-026–032, RF-142, RN-061–068 do épico)

## User Story
Como time do Pulso, quero suítes automatizadas na API e no web para os fluxos críticos de metas, para detectar regressões em criação, aportes, conclusão, reabertura e cálculos.

## Critérios de Aceite (alto nível)
- [x] Os 6 arquivos de teste previstos na TASK-048 existem (2 na API, 4 no web).
- [x] API: criação com prazo futuro, aporte parcial, auto-conclusão, bloqueio de aporte acima do restante, exclusão de aporte com reabertura e aporte inexistente.
- [x] API: sugestão de reserva de emergência (service e util).
- [x] Web: chamada HTTP de sugestão de reserva, regras de ícone por nome e smoke de render da página e do card.
- [ ] `metaBalanceUtils.test.js` cobrindo progresso, sugestão mensal e vencimento: só cobre a reserva de emergência.
- [ ] Testes de transições de status (`editarMeta`), listagem/resumo, exclusão de meta, notificação `META_ATINGIDA` e isolamento por usuário.
- [ ] Web: abas da página, labels/progresso do card e demais chamadas HTTP do service.

## Fora de Escopo
- Testes de integração/E2E com banco real e testes das rotas/controller de metas.
