# Agregação de contexto financeiro do usuário

## Discovery
Épico: `PULSO-EPIC-013` (Insights Inteligentes) · Card: `PULSO-FEAT-071` · Tasks: `PULSO-TASK-142` (snapshot de insights no banco), `PULSO-TASK-143` (`insightContextService`). O dossiê é a única fonte de números de Insights e do Chatbot: a IA só narra (RN-181, RN-182).

## User Story
Como sistema de Insights,
quero montar um dossiê determinístico e compacto do mês com os dados só do usuário,
para alimentar os cálculos e o prompt sem expor dados de outros usuários.

## Acceptance Criteria (high-level)
- [x] Série de 6 meses (receitas, despesas e saldo) terminando no mês de referência, com resumo e variação contra o mês anterior
- [x] Categorias: até 8, com valor do mês, mês anterior, média dos 3 meses anteriores, variações e % do mês; sem categoria vira "Sem categoria"
- [x] Estabelecimentos: até 6 descrições que mais pesaram no mês (vezes, total e média)
- [x] Recursos: saldo por recurso e gasto do mês por recurso (VA/VR)
- [x] Orçamento (limite, gasto, % usado) e até 10 metas ativas (progresso, prazo, meses restantes, valor mensal sugerido, vencida)
- [x] Perfil só com `modoUso`, renda planejada e se usa VA/VR
- [x] Todas as consultas filtram pelo `usuarioId`; ajustes de saldo de importação ficam fora
- [x] Painel do mês persistido em `insights_mensais` (um por usuário e mês, `payload` JSON + `geradoPor`, `provedor`, `modelo`)

## Out of Scope
- Cálculo de score, projeções e alertas (`PULSO-FEAT-072`)
- Texto gerado pela IA (`PULSO-FEAT-073`)

## Decisões técnicas
- `agregarContexto` é puro (recebe os dados já buscados); `carregarDados` faz as consultas e `montarContexto` junta os dois para o Chatbot.
- Mês corrente usa os dias decorridos até hoje; mês fechado considera todos os dias. `temDados` é falso quando a série não tem nenhum movimento.
- Falha ao ler o orçamento não derruba o contexto: o bloco vem vazio.
