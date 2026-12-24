# Catálogo de 76 conquistas, avaliador e badges

## Discovery
Épico: `PULSO-EPIC-019` (Gamificação) · Card: `PULSO-FEAT-104` · Tasks: `PULSO-TASK-257` (catálogo), `PULSO-TASK-258` (avaliador, job diário e sincronização), `PULSO-TASK-259` (badges e emblemas). Auditoria de origem: `Documentacao/03-Auditorias/Product Owner/11-Gamificacao.md`.

## User Story
Como usuário do Pulso,
quero ganhar conquistas conforme uso o app e ver o quanto falta para as próximas,
para ter metas pequenas que reforcem bons hábitos financeiros.

## Acceptance Criteria (high-level)
- [x] Catálogo de 76 conquistas em 11 categorias, com raridade (Comum, Rara, Épica, Lendária), critério avaliável e XP (10, 25, 50/75 e 100/200)
- [x] Os 3 códigos do catálogo antigo continuam existindo (quem já desbloqueou não perde)
- [x] Cada critério declara os eventos que o reavaliam; nada é avaliado fora deles
- [x] Desbloqueio idempotente, com XP pelo histórico e notificação que abre `/achievements`
- [x] Conquistas de elo são avaliadas por último (o XP das outras pode subir o elo)
- [x] Primeira ativação sincroniza o histórico em uma notificação só ("resumo")
- [x] Job diário em lotes (dia 1 inclui os critérios de mês fechado); falha de um usuário não para o lote
- [x] `GET /api/gamification/conquistas` com status, data e progresso das bloqueadas
- [x] `AchievementBadge` (hexágono com raridade, categoria e progresso) e `EloEmblem` (escudo, asas, coroa)

## Out of Scope
- Tela e vitrine (`PULSO-FEAT-107`)
- Quiz diário e desafios (`PULSO-FEAT-105` e `106`)

## Decisões técnicas
- Meses de fechamento (mês anterior) e de calendário seguem o fuso de São Paulo, não UTC.
- Contagens ignoram os ajustes de saldo criados pela importação, para não inflar conquistas.
- Critérios de mês (`MES_ALGUM`, `MESES_SEGUIDOS`) carregam os dados mensais uma vez para várias conquistas.
