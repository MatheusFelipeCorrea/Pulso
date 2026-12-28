# Spec BDD — Geração do painel com IA

> Testes em `Codigo/Pulso/api/tests/unit/services/insights/insightGenerationService.test.js` (roteador de IA mockado).

## Feature: painel do mês com textos da IA

### Scenario 1: Blocos determinísticos sem IA
Given um usuário com movimento no mês
When a base do painel é calculada
Then resumo, categorias, score, projeções, alertas, sugestões, previsão, anomalias, assinaturas e impacto nas metas são montados sem chamar a IA
And sem metas, os aportes não são consultados
- **Evidência:** `insightGenerationService.test.js` › "monta os blocos determinísticos sem chamar a IA", "sem metas não consulta aportes"

### Scenario 2: Mês sem dados
Given um mês sem nenhum movimento, ou um mês fechado sem receitas nem despesas (mesmo com histórico anterior)
When o painel é gerado
Then volta `semDados: true` com `geradoPor: "regras"` e a IA não é chamada
And no começo do mês corrente o histórico ainda sustenta o painel
- **Evidência:** `insightGenerationService.test.js` › "sem movimento devolve painel vazio", "mês fechado sem movimento é vazio mesmo com histórico", "não chama a IA para mês sem dados"

### Scenario 3: Textos da IA aplicados
Given a IA respondendo no formato esperado
When o painel é gerado
Then resumo, comentário do score, comentários das categorias e textos das sugestões vêm da IA, `geradoPor` é `ia`
And a IA recebe só a visão enxuta do painel, sem ids, com chaves opacas `s1`, `s2`…
And dicas gerais usam chave derivada do título, para o status não passar a outra dica
- **Evidência:** `insightGenerationService.test.js` › "usa os textos da IA e manda só a visão sem ids", "limita aportes ao mês, não repete dicas e usa chave estável"

### Scenario 4: Valores inventados são descartados
Given um texto da IA que cita um valor em R$ que não existe no painel
When os textos são mesclados
Then esse texto é descartado e o de regras é mantido; valores do painel com diferença de arredondamento são aceitos
And `R$ 1500`, markdown, sinal e "reais" também entram na conferência
- **Evidência:** `insightGenerationService.test.js` › "descarta texto da IA que cita valores inexistentes e mantém o de regras", "aceita valores do painel com tolerância de arredondamento", "confere formatos alternativos de valor"

### Scenario 5: Chaves inventadas e links
Given a IA devolvendo sugestões com chaves que não existem e textos com URL
When os textos são mesclados
Then as chaves inventadas são ignoradas, os links são removidos e o resto do texto é aproveitado; se nada serviu, `geradoPor` é `regras`
- **Evidência:** `insightGenerationService.test.js` › "ignora chaves inventadas, remove links e cai para regras se nada serviu", "link sem valores é limpo mas o resto do texto é aproveitado"

### Scenario 6: IA fora do ar
Given o roteador falhando ou respondendo fora do formato
When o painel é gerado
Then o painel sai com os textos por regras e `geradoPor: "regras"`, sem erro
- **Evidência:** `insightGenerationService.test.js` › "cai para regras quando a IA falha ou responde fora do formato"

### Scenario 7: Geração sem IA
Given `usarIa=false`
When o painel é gerado
Then o roteador nunca é chamado
- **Evidência:** `insightGenerationService.test.js` › "usarIa=false nunca chama o roteador"
