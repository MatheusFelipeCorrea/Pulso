# Motor de gamificação: XP, elos, streak e módulo opcional

## Discovery
Épico: `PULSO-EPIC-019` (Gamificação) · Card: `PULSO-FEAT-103` · Tasks: `PULSO-TASK-254` (modelo, XP, elo), `PULSO-TASK-255` (streak, módulo opcional), `PULSO-TASK-256` (API). Auditoria de origem: `Documentacao/03-Auditorias/Product Owner/11-Gamificacao.md`.

## User Story
Como usuário do Pulso,
quero que meu XP, meu elo e meu streak reflitam o que eu faço no app, e poder desligar a gamificação sem perder nada,
para me manter motivado do meu jeito.

## Acceptance Criteria (high-level)
- [x] Elo calculado do XP total (18 degraus, Bronze III a Lendário I); a coluna `nivel` fica sem uso
- [x] XP gravado no histórico (`EventoXp`) e idempotente por evento (origem + referência)
- [x] Transação dá +5 XP, no máximo 3 por dia (São Paulo); meta concluída dá +100 XP, uma vez por meta
- [x] Conquista dá XP pelo mesmo histórico (sem `increment` direto)
- [x] Subir de elo gera a notificação "Você subiu para …!"
- [x] Streak no fuso de São Paulo; dia ativo = transação ou quiz; na leitura, sem atividade ontem nem hoje = 0
- [x] Módulo desligado: nada de XP, streak, conquista ou notificação de gamificação; religar recomeça só o streak
- [x] Falha na gamificação não derruba a criação da transação nem a conclusão da meta
- [x] `GET /api/gamification/resumo`, `GET /historico?dias=1..30`, `GET|PATCH /preferencias`, todas autenticadas
- [ ] `desafio`, `quizHoje` e `dica` no resumo (chegam com as features 105 e 106; hoje vêm `null`)

## Out of Scope
- Catálogo das 76 conquistas e avaliador (`PULSO-FEAT-104`)
- Quiz diário (`PULSO-FEAT-105`) e desafios mensais (`PULSO-FEAT-106`)
- Tela `/achievements` (`PULSO-FEAT-107`)

## Decisões técnicas
- Limite de 3 transações por dia contado antes de gravar: duas criações exatamente simultâneas podem passar do limite por 1. Aceito pelo custo baixo; o histórico continua idempotente por transação.
- Sem cache por requisição da preferência do módulo: é uma leitura por chave única e evita valor velho logo depois do `PATCH`.
- A migration preenche `ultimo_dia_ativo` a partir de `ultima_atividade` (convertida para São Paulo), para os streaks atuais não zerarem.
