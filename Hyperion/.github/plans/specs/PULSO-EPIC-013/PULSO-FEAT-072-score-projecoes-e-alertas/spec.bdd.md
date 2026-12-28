# Spec BDD — Score, projeções e alertas

> Testes em `Codigo/Pulso/api/tests/unit/services/insights/{insightAnalysis,insightScoreService}.test.js`.

## Feature: camada determinística de Insights

### Scenario 1: Score igual ao do Dashboard
Given o contexto do mês
When o score é calculado
Then o valor, o rótulo e o checklist saem de `calcularSaudeFinanceira`, os mesmos do Dashboard
- **Evidência:** `insightAnalysis.test.js` › "score usa a mesma fórmula do Dashboard"

### Scenario 2: Base e cenários da projeção
Given o mês em andamento e 3 meses fechados anteriores
When as projeções são calculadas
Then a base é a média desses 3 meses e há os cenários Otimista, Ritmo atual e Pessimista em 3, 6 e 12 meses
And sem nenhum mês fechado no histórico, a base é estimada pelo ritmo do mês corrente
- **Evidência:** `insightAnalysis.test.js` › "usa a média dos 3 meses fechados como base no mês em andamento", "gera 3 cenários em 3, 6 e 12 meses", "sem meses fechados no histórico estima pelo ritmo do mês corrente"

### Scenario 3: Dias até o saldo ficar negativo
Given o cenário Ritmo atual
When o saldo mensal é negativo
Then `diasAteNegativo` é calculado pelo saldo acumulado; saldo já negativo dá `0`; saldo mensal positivo dá `null`
- **Evidência:** `insightAnalysis.test.js` › "calcula em quantos dias o saldo fica negativo quando o ritmo é deficitário", "saldo já negativo retorna 0 dias; saldo mensal positivo retorna null"

### Scenario 4: Alertas de orçamento
Given categorias com orçamento acima de 100% e acima de 80%
When os alertas são montados
Then aparecem "passou do limite" (alta) e "já está em N%" (média), ordenados por severidade
- **Evidência:** `insightAnalysis.test.js` › "avisa orçamento estourado e perto do limite, ordenando por severidade"

### Scenario 5: Alertas de metas
Given uma meta vencida e outra que exige mais que a sobra média por mês
When os alertas são montados
Then aparecem `META_VENCIDA` e `META_ATRASADA`
- **Evidência:** `insightAnalysis.test.js` › "avisa meta vencida e meta que exige mais que a sobra média"

### Scenario 6: Alertas de fluxo e saldo
Given despesas acima das receitas e saldo que fica negativo em até 90 dias
When os alertas são montados
Then aparecem `DESPESAS_MAIORES` e `SALDO_NEGATIVO`
And o alerta de saldo distingue saldo já negativo, saldo zerado e menos de um dia no ritmo atual
- **Evidência:** `insightAnalysis.test.js` › "avisa despesas maiores que receitas e saldo negativo próximo", "distingue saldo %d no alerta de saldo negativo"

### Scenario 7: VA acabando no ritmo atual
Given o mês em andamento e gasto de VA
When os alertas são montados
Then avisa "No ritmo atual, seu VA acaba por volta do dia N"; mês fechado não prevê fim de benefício
- **Evidência:** `insightAnalysis.test.js` › "prevê quando o VA acaba no ritmo atual", "mês fechado não prevê fim de benefício"

### Scenario 8: Textos por regras
Given que a IA não é usada
When os textos são montados
Then há resumo do mês, comentário para cada categoria (4 casos), sugestão de meta quando sobra dinheiro e não há metas e menção aos gastos frequentes
- **Evidência:** `insightAnalysis.test.js` › "resume o mês e comenta cada categoria sem usar IA", "sugere meta quando sobra dinheiro…", "comentários de categoria cobrem os quatro casos", "mês com despesas em queda…"

### Scenario 9: Score do dia em `historico_score`
Given um usuário com movimento
When o score do dia é registrado
Then cria o registro de hoje ou atualiza o que já existe (um por dia); usuário sem movimento não ganha registro
- **Evidência:** `insightScoreService.test.js` › "cria o registro do dia quando ainda não existe", "atualiza o registro do dia em vez de duplicar", "usuário sem movimento não ganha registro"
