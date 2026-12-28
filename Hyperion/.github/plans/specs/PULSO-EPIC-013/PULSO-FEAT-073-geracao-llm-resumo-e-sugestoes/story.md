# Geração LLM — resumo e sugestões

## Discovery
Épico: `PULSO-EPIC-013` (Insights Inteligentes) · Card: `PULSO-FEAT-073` · Tasks: `PULSO-TASK-146` (prompt e orquestração), `PULSO-TASK-147` (sugestões no prompt). Pela atualização da Fase 4, a chamada passa pelo `aiProviderRouter` e os números são sempre do cálculo determinístico: a IA só escreve textos (RN-182, RN-185). `educacao[]` saiu do painel.

## User Story
Como usuário do Pulso,
quero ler o meu mês em linguagem natural, com sugestões que citam os meus dados,
para entender rápido o que aconteceu e o que fazer.

## Acceptance Criteria (high-level)
- [x] Painel do mês montado com resumo, série, categorias, score, projeções, alertas (até 8), sugestões (até 6), previsão, anomalias, assinaturas e impacto nas metas
- [x] A IA recebe uma visão enxuta e sem ids do painel e devolve JSON com `resumo`, `scoreComentario`, `comentariosCategorias`, `sugestoes` (por chave) e `dicas` opcionais
- [x] Prompt em pt-BR: só números do JSON, sem links, sem recomendar produtos financeiros, anomalias como "possíveis", texto do mês em andamento sem dizer que "fechou"
- [x] Textos da IA aplicados campo a campo sobre os de regras; texto que cita valor em R$ inexistente no painel é descartado
- [x] Chaves de sugestão inventadas pela IA são ignoradas; links são removidos dos textos
- [x] IA indisponível ou resposta fora do formato → textos por regras, sem erro
- [x] `geradoPor` é `ia` quando ao menos um texto veio da IA, senão `regras`
- [x] Mês sem dados não chama a IA e devolve painel `semDados`

## Out of Scope
- Conteúdo educativo no painel (vai para o chat, `PULSO-FEAT-110`)
- Persistência, rotas e jobs (`PULSO-FEAT-074`)

## Decisões técnicas
- A chamada usa `json: true`, `temperatura: 0.4`, `maxTokens: 1800` e `finalidade: 'insights'`; a resposta é validada por schema zod.
- A conferência de números tolera diferença de até R$ 0,51 (arredondamento).
- `dicas` da IA entram como sugestões `GERAL` sem ação, só enquanto houver espaço até 6 sugestões.
- `calcularPainelBase` (sem IA) é reaproveitado pelo "Aplicar sugestão" e com `usarIa=false` o roteador nunca é chamado.
