# API, cache, job e regenerar

## Discovery
Épico: `PULSO-EPIC-013` (Insights Inteligentes) · Card: `PULSO-FEAT-074` · Tasks: `PULSO-TASK-148` (rotas `/insights` e regenerar), `PULSO-TASK-149` (job mensal e cron). Decisão do PO (24/12/2026): regenerar **sem limite mensal**, só um freio de 5 por minuto; job no dia 1 pela fila `event.ai-insights`; score gravado por job diário; o disparo ao lançar transação fica desligado.

## User Story
Como usuário do Pulso,
quero abrir o painel do mês, regenerá-lo quando quiser e receber o do mês fechado automaticamente,
para ter os insights sempre à mão sem depender de lançar uma transação.

## Acceptance Criteria (high-level)
- [x] `GET /api/insights?mes=YYYY-MM` (padrão o mês atual) devolve o painel guardado ou gera na hora no primeiro acesso
- [x] Mês inválido, futuro ou anterior a 12 meses responde `400`
- [x] `POST /api/insights/regenerar` (corpo `{ mes? }`) sempre gera de novo e sobrescreve, sem limite mensal; freio de 5 por minuto por usuário (`429` "Muitas regenerações seguidas. Aguarde um minuto e tente novamente.")
- [x] `GET /api/insights/score?dias=1..90` (padrão 30) devolve `{ pontos: [{ data, score }] }`
- [x] Todas as rotas exigem token (`401` sem ele)
- [x] Resposta não expõe provedor nem modelo; traz `geradoPor` e `atualizadoEm`
- [x] Job mensal (dia 1, 06:00 São Paulo) publica um evento `MENSAL` por usuário com movimento na fila `event.ai-insights`; o consumidor gera o painel e cria a notificação `INSIGHT_IA` com link `/insights?mes=YYYY-MM`, uma vez por usuário e mês
- [x] Job diário (00:30 São Paulo) grava o score de quem teve transação nos últimos 90 dias, em lotes de 200
- [x] `tentarGerarInsightAposTransacao` comentado no `transactionService`

## Out of Scope
- Ações das sugestões (`PULSO-FEAT-116`)
- Resumo semanal (`PULSO-FEAT-118`)

## Decisões técnicas
- Painel guardado em `insights_mensais` (único por usuário e mês). Painel guardado sem dados é refeito no acesso seguinte, porque o mês pode ter ganhado movimento.
- Cliques simultâneos no mesmo usuário e mês compartilham uma única geração (mapa em memória).
- Fora do dia 1 o job mensal não faz nada, a menos que seja forçado; na virada de ano gera dezembro do ano anterior. Falha em um usuário não interrompe os outros.
- Mês sem dados não gera notificação; a idempotência usa `metadados.chave = mensal:YYYY-MM`.
