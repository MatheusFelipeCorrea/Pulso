# Jobs — alertas e recorrência

- **Card:** PULSO-FEAT-033 · **Épico:** PULSO-EPIC-006 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RN-094 · RN-095 · RN-098

## User Story
Como usuário do Pulso, quero ser notificado no dia certo antes de cada vencimento e ter meus lembretes recorrentes gerados automaticamente, para não precisar recadastrar contas todo mês.

## Critérios de Aceite (alto nível)
- [x] `reminderAlertJob` varre lembretes não pagos e cria `LEMBRETE_VENCIMENTO` quando hoje = vencimento − antecedência (link `/calendar`).
- [x] Sem notificação duplicada para o mesmo lembrete e a mesma data de alerta.
- [x] `gerarInstanciasMensais` cria a instância do mês corrente para templates `repetirMensal` sem duplicar.
- [x] `avancarRepeticaoPorDias` avança o vencimento de lembretes vencidos e não pagos, com teto de 10.000 iterações e guarda para `repetirCadaDias <= 0`.
- [x] Jobs registrados na fila de jobs e disparados por `GET /api/cron/daily` (protegido por `CRON_SECRET`), agendamento de alerta `0 10 * * *` em `America/Sao_Paulo`.
- [ ] RN-098 completo: se o template (primeira ocorrência) for marcado como pago, as instâncias mensais seguintes deixam de ser geradas.

## Fora de Escopo
- Paginação do job de alertas (evolução futura citada no épico).
- Entrega/listagem das notificações (módulo de Notificações).
