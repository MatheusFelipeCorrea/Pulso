# QA — testes de grupos

- **Card:** PULSO-FEAT-045 · **Épico:** PULSO-EPIC-008 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** nenhum citado no card (cobre RF-088–102 / RN-111–120 indiretamente)

## User Story
Como time do Pulso, quero suítes de regressão para convites, membros, viagem e metas de grupo, para mudar o módulo sem quebrar fluxos críticos.

## Critérios de Aceite (alto nível)
- [x] API: `grupoService.test.js` cobre normalização/regex do código e `atualizarModoDivisao` (sucesso e não membro → 404).
- [x] API: `grupoImageStorageService.test.js` cobre formato inválido, limite de 2 MB e storage local.
- [x] Web: `grupoService.test.js` (client do modo de divisão), `groupDetailUtils.test.js` (RF-095) e `groupInvite.test.js` (formatação e link).
- [x] E2E: `groups.spec.js` cobre o redirect de não autenticado, a abertura do modal de criar e o "Alterar foto" do admin (os dois últimos só com `E2E_API_READY`).
- [ ] API: CRUD, entrar, membros e metas no `grupoService.test.js` (prometido pela task, mas ausente).

## Fora de Escopo
- Testes de tempo real (`Codigo/Pulso/api/tests/integration/realtime.test.js`) — PULSO-EPIC-014.
