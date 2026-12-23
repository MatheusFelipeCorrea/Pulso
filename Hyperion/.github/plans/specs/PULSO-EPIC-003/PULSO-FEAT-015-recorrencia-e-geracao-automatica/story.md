# Recorrência e geração automática

- **Card:** PULSO-FEAT-015 · **Épico:** PULSO-EPIC-003 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-020 · RF-021

## User Story
Como estudante usuário do Pulso, quero cadastrar uma transação que se repete (semanal, quinzenal, mensal ou anual) e encerrá-la quando quiser, para não precisar lançar contas fixas todo mês sem perder o histórico já registrado.

## Critérios de Aceite (alto nível)
- [x] `POST /api/transacoes` com `recorrente=true` exige `regraRecorrencia` e permite data futura; a transação vira a "mãe" da série.
- [x] O formulário gera a regra (RRULE simplificada) a partir de frequência e "até quando" (sem fim ou data específica com `UNTIL`).
- [x] Job diário (00:05 via node-cron; ou `/api/cron/daily` na Vercel) cria a filha do dia (`paiId` = mãe) quando hoje é ocorrência, respeitando `UNTIL` e sem duplicar filha do mesmo dia; copia as tags.
- [x] "Excluir só esta" remove apenas a transação selecionada.
- [x] "Excluir esta e futuras" remove filhas com data ≥ data de corte, aplica `UNTIL` (dia anterior ao corte) na mãe, marca a mãe como não recorrente e preserva filhas anteriores.
- [ ] Ao escolher "esta e futuras" **na própria mãe**, a mãe não é removida (permanece como lançamento comum).
- [ ] Mãe com data futura gera, no dia da data, uma filha duplicada além da própria mãe.

## Fora de Escopo
- RRULE completa (BYDAY, COUNT, FREQ=DAILY etc.) — apenas WEEKLY/INTERVAL, MONTHLY e YEARLY.
- Edição da regra de recorrência de uma série existente.
- Recorrência de lembretes (job separado).
