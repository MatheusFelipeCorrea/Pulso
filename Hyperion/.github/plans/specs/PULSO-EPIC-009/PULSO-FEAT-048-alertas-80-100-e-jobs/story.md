# Alertas 80%/100% e jobs

- **Card:** PULSO-FEAT-048 · **Épico:** PULSO-EPIC-009 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-111 · RF-112 · RN-056 · RN-057 · RN-058 · RN-060

## User Story
Como usuário com orçamento mensal, quero ser notificado quando uma categoria atingir 80% e quando estourar o limite, sem receber alertas repetidos e sem ser impedido de registrar transações, para corrigir o rumo a tempo.

## Critérios de Aceite (alto nível)
- [x] `ALERTA_ORCAMENTO` quando o percentual está entre 80 e 100; `ORCAMENTO_ESTOURADO` a partir de 100.
- [x] Deduplicação por `tipo + categoriaId + mesReferencia` (metadados `{ categoriaId, mesReferencia, percentual }`).
- [x] Usuário sem orçamento no mês é ignorado; categorias sem limite não geram alerta (RN-060).
- [x] `linkAcao: '/budget'`.
- [x] Job `budget-alert` agendado a cada 20 min (node-cron) e disparado por `/api/cron` (tick e daily).
- [x] O orçamento nunca bloqueia transação (RN-058): o módulo de transações não consulta orçamento.
- [ ] "Job via startup": não há execução no boot do servidor, só agendamento.
- [ ] "`userSyncService` após mutações relevantes": o sync é chamado pelo web (`POST /api/sync`) ao montar o layout, no máximo a cada 20 min por sessão, e não após criar/editar transações.

## Fora de Escopo
- Listagem e leitura de notificações (módulo de Notificações).
- Widget de alertas no dashboard (PULSO-FEAT-049).
