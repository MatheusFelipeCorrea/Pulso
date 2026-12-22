# Aportes e ciclo de vida da meta

- **Card:** PULSO-FEAT-020 · **Épico:** PULSO-EPIC-004 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-027 · RF-031 · RF-032 · RN-062 · RN-063 · RN-064 · RN-065 · RN-066

## User Story
Como usuário com metas, quero registrar e corrigir aportes, pausar, retomar e concluir minhas metas e ser avisado quando uma for atingida, para acompanhar o ciclo de vida de cada objetivo.

## Critérios de Aceite (alto nível)
- [x] `POST /api/metas/:id/aportes` registra aporte (`201 { meta, aporte }`) e incrementa `valorAtual`.
- [x] Aporte só em meta ATIVA (RN-064, RN-066), com valor ≤ valor restante (RN-062) e data não futura.
- [x] Ao atingir o alvo por aporte, a meta vira CONCLUIDA com `concluidaEm` (RN-063) e gera notificação `META_ATINGIDA` com `linkAcao: '/goals'` (RF-032).
- [x] `PATCH` com `status`: pausar só ATIVA, retomar só PAUSADA, concluir só com valor restante 0, CANCELADA bloqueada (RN-065).
- [x] `DELETE /api/metas/:id/aportes/:aporteId` recalcula `valorAtual` e reabre meta CONCLUIDA para ATIVA quando volta a faltar valor.
- [ ] Meta concluída imutável: enviar `status: 'CONCLUIDA'` junto com outros campos permite editar nome, prazo e `valorAlvo` de meta concluída.

## Fora de Escopo
- CRUD base e listagem (PULSO-FEAT-018).
- Aportes em metas de grupo (`/api/grupos/:id/metas/:metaId/aportes`).
