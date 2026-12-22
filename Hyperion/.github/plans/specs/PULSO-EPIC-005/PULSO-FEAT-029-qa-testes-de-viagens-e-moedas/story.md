# QA — testes de viagens e moedas

- **Card:** PULSO-FEAT-029 · **Épico:** PULSO-EPIC-005 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** nenhum citado no card (regressão de RF-033–043)

## User Story
Como time do Pulso, quero suítes automatizadas de API e web para cotações, conversão, destinos, passagens e a página principal, para detectar regressões no módulo de viagens e moedas.

## Critérios de Aceite (alto nível)
- [x] As 8 suítes de API da PULSO-TASK-060 existem (moedas, resolver, capa, passagem, catálogo, sazonalidade, rotas de transporte, GeoNames), além de `duffelProvider.test.js`.
- [x] As 3 suítes web da PULSO-TASK-060 existem (`tripsPage`, `tripDestinationDisplay`, `tripDestinationImages`).
- [ ] Regressão de "pretensões" (citada no contexto do card): não há teste de despesas/observações, de `viagemService`, de rotas nem do detalhe da viagem.
- [ ] "UI principal": o teste da `TripsPage` só verifica que o título aparece.

## Fora de Escopo
- Testes de integração HTTP (supertest) e E2E do módulo — não previstos na task.
