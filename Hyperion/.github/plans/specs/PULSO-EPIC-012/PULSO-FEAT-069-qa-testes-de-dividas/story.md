# QA — testes de dívidas

- **Card:** PULSO-FEAT-069 · **Épico:** PULSO-EPIC-012 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** sem RF/RN citados no card (regressão de RF-126 a RF-132 e RN-075 a RN-080)

## User Story
Como time do Pulso, quero suítes unitárias na API e no web para o módulo de dívidas, para detectar regressões em saldo, pagamentos, alertas e badges antes do deploy.

## Critérios de Aceite (alto nível)
- [x] API: `debtService.test.js` (CRUD, pagar, quitar, excluir pagamento com reabertura)
- [x] API: `debtAlertService.test.js` (dias 7/2/0, saldo zero, dedup)
- [x] API: `debtMapper.test.js` (formatação e saldo)
- [x] API: `debtCleanupJob.test.js` (retenção de 180 dias) e, além do card, `debtAlertJob.test.js`
- [x] Web: `debtBalanceUtils.test.js`, `debtStatusUtils.test.js`, `debtFilters.test.js`, `debtService.test.js` e `debtDetailsModal.test.js`
- [ ] Cobertura de "reabrir" no `debtService.test.js` da API: só a reabertura por exclusão de pagamento é testada; `reabrirDivida` (`PATCH /reabrir`) não tem teste

## Fora de Escopo
- Testes de integração HTTP (supertest) das rotas `/api/dividas`
- Testes de renderização de página/componentes React do módulo (exceto o helper do modal de detalhes)
- Testes E2E
