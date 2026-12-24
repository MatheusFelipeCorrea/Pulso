# Score, projeções e alertas preditivos

## Discovery
Épico: `PULSO-EPIC-013` (Insights Inteligentes) · Card: `PULSO-FEAT-072` · Tasks: `PULSO-TASK-144` (score e `HistoricoScore`), `PULSO-TASK-145` (projeções e alertas). Camada determinística que a IA só narra (RN-182).

## User Story
Como usuário do Pulso,
quero ver minha saúde financeira, para onde meu saldo vai e o que merece atenção,
para corrigir a rota com números confiáveis.

## Acceptance Criteria (high-level)
- [x] Score 0–100 com a mesma fórmula do Dashboard (`calcularSaudeFinanceira`), usando receitas, despesas, orçamento e até 4 metas
- [x] Score gravado em `historico_score` com `detalhes` (rótulo e checklist), um registro por dia
- [x] Projeções com base na média de até 3 meses (meses sem movimento ficam de fora); no mês corrente a base são os 3 meses fechados anteriores
- [x] Cenários Otimista (receita ×1,05, despesa ×0,9), Ritmo atual e Pessimista (receita ×0,95, despesa ×1,1) em 3, 6 e 12 meses
- [x] `diasAteNegativo`: dias até o saldo ficar negativo no ritmo atual, `0` se já negativo, `null` se o saldo mensal é positivo
- [x] Alertas `{ tipo, severidade, texto }`: orçamento estourado (≥100%) e perto (≥80%), VA/VR acabando, meta vencida, meta acima da sobra média, despesas maiores que receitas e saldo negativo em até 90 dias; ordenados por severidade
- [x] Textos por regras (resumo, comentário por categoria, sugestões e comentário do score) para quando a IA não responde

## Out of Scope
- Job diário que grava o score (`PULSO-FEAT-074`)
- Gráfico da evolução do score (`PULSO-FEAT-117`)

## Decisões técnicas
- Sem nenhum mês fechado no histórico, a base da projeção estima o mês corrente pelo ritmo dos dias decorridos.
- Fim de VA/VR só é previsto no mês em andamento.
- Comentário por categoria tem 4 casos: gasto novo, ≥15% acima, ≥15% abaixo ou em linha com a média dos 3 meses.
