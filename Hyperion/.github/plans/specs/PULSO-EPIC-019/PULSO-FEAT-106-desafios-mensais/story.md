# Desafios mensais personalizados com recompensa em XP

## Discovery
Épico: `PULSO-EPIC-019` (Gamificação) · Card: `PULSO-FEAT-106` · Task: `PULSO-TASK-263`. Decisão do PO: o desafio nasce de **regras sobre o histórico do usuário** (sem IA); a IA fica como evolução opcional na Fase 4.

## User Story
Como usuário do Pulso,
quero um desafio por mês, na minha medida, com recompensa em XP,
para ter um objetivo concreto que melhore minhas finanças.

## Acceptance Criteria (high-level)
- [x] 8 modelos: reduzir categoria, orçamento em dia, dias ativos, guardar receita, aportar em meta, dias sem gasto, quiz do mês e quitar parcela
- [x] Dificuldade pelo elo (Bronze/Prata fácil, Ouro/Platina médio, Diamante/Lendário difícil) e XP de 100, 200 ou 300
- [x] Vence o modelo de maior impacto; empate em até 5% decide por semente `usuário:mês`; nunca repete o modelo do mês anterior
- [x] Usuário sem histórico recebe "dias ativos" fácil
- [x] Geração idempotente (um por usuário por mês), inclusive com corrida
- [x] Progresso medido por modelo e atualizado pelos eventos que o modelo escuta
- [x] Modelos de fechamento só concluem com o mês fechado; os demais, ao bater o alvo; XP pago uma vez
- [x] Mês fechado sem cumprir vira `NAO_CONCLUIDO`, sem XP nem penalidade
- [x] Job diário fecha o mês anterior, gera o novo e conta o resultado, em lotes
- [x] `GET /api/gamification/desafios?limite=1..24` (padrão 12) e `desafio` no resumo

## Out of Scope
- Banner do desafio na tela (`PULSO-FEAT-107`)
- Desafio gerado por IA (Fase 4)

## Decisões técnicas
- "Gaste até" é um teto: `situacao` distingue `NO_CAMINHO`, `CUMPRINDO`, `PERDIDO`, `CONCLUIDO` e `NAO_CONCLUIDO`.
- Metas de aporte usam a renda do usuário e são limitadas ao que falta nas metas; sem renda usam 100/200/300.
