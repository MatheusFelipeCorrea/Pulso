# QA — testes de insights inteligentes

## Discovery
Épico: `PULSO-EPIC-013` (Insights Inteligentes) · Card: `PULSO-FEAT-076` · Task: `PULSO-TASK-152`. Regressão para roteador, contexto, score, projeções, geração, API, jobs e UI, sempre com a IA mockada (sem chamada real).

## User Story
Como time do Pulso,
quero suítes automatizadas cobrindo todo o fluxo de Insights,
para evoluir o módulo sem quebrar números, cotas ou a tela.

## Acceptance Criteria (high-level)
- [x] Roteador de IA testado com `fetch` mockado (rodízio, descanso, fallback, timeout, imagem, sigilo das chaves)
- [x] Contexto, análise, extras (assinaturas, anomalias, previsão, impacto, sugestões acionáveis) testados como funções puras com fixtures
- [x] Geração com o roteador mockado: textos da IA, descarte de valores inventados e queda para regras
- [x] Painel, ações, score e resumo semanal com Prisma e serviços mockados
- [x] Rotas com `supertest` (401, 400, 429 e usuário do token)
- [x] Jobs (mensal, score diário, semanal) e consumidor da fila `event.ai-insights`
- [x] Página `/insights` e utilitários com Vitest e Testing Library

## Out of Scope
- Testes ponta a ponta contra Gemini ou OpenRouter reais
- Testes de carga

## Decisões técnicas
- Fixtures compartilhadas em `api/tests/helpers/insightFixtures.js`.
- Datas fixas (`hoje`) injetadas nos serviços e jobs, para os testes não dependerem do relógio.
