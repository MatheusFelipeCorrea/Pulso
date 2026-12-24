# Spec BDD — Desafios mensais

> Testes em `Codigo/Pulso/api/tests/unit/services/gamification/{challengeModels,challengeService}.test.js` e `Codigo/Pulso/api/tests/integration/gamificationRoutes.test.js`.

## Feature: desafio mensal por regras

### Scenario 1: Dificuldade e recompensa pelo elo
Given um usuário em qualquer elo
When o desafio é definido
Then a recompensa é 100, 200 ou 300 XP conforme a dificuldade, e existem exatamente 8 modelos
- **Evidência:** `challengeModels.test.js` › "paga 100, 200 ou 300 XP", "são exatamente 8 modelos"

### Scenario 2: Cada modelo só vale para quem tem os dados
Given o histórico do usuário
When a elegibilidade de cada modelo é calculada
Then "reduzir categoria" usa a categoria variável de maior média (ignora recorrentes e média baixa)
And "orçamento em dia" exige orçamentos ativos; "dias ativos" só para quem aparece pouco; "guardar receita" exige receita recorrente e algum mês positivo
And "aportar em meta" respeita a renda e o que falta; "dias sem gasto" só para quem gasta quase todo dia; "quiz do mês" só com poucos quizzes; "quitar parcela" exige dívida "eu devo" em aberto
- **Evidência:** `challengeModels.test.js` › "REDUZIR_CATEGORIA…", "ORCAMENTO_EM_DIA exige orçamentos ativos", "DIAS_ATIVOS: 15/20/25…", "GUARDAR_RECEITA…", "APORTAR_META…", "DIAS_SEM_GASTO…", "QUIZ_DO_MES…", "QUITAR_PARCELA…"

### Scenario 3: Escolha do modelo
Given vários modelos elegíveis
When o desafio é escolhido
Then vence o de maior impacto, o modelo do mês anterior não repete (a menos que seja o único) e o empate usa a semente do usuário e do mês
And quem não tem histórico recebe "dias ativos" fácil, mesmo em elo alto
- **Evidência:** `challengeModels.test.js` › "usuário sem histórico recebe DIAS_ATIVOS fácil…", "escolhe o de maior impacto", "não repete o modelo do mês anterior", "repete o anterior se ele for o único elegível", "sem nenhum elegível cai em DIAS_ATIVOS…", "empate de impacto é decidido pela semente…"

### Scenario 4: Geração idempotente
Given o módulo ligado
When o desafio do mês é pedido duas vezes, ou por duas requisições ao mesmo tempo
Then o mesmo desafio é devolvido (a segunda geração lê o que ganhou a corrida)
And com o módulo desligado nada é gerado
- **Evidência:** `challengeService.test.js` › "gerar duas vezes no mês devolve o mesmo desafio", "corrida entre duas gerações…", "módulo desligado: não gera", "propaga erros inesperados da criação", "usa o histórico: elo Ouro…", "não repete o modelo do mês anterior"

### Scenario 5: Progresso medido por modelo
Given um desafio ativo
When o progresso é medido
Then cada modelo usa a sua fonte (despesa da categoria, gasto por orçamento, dias ativos, taxa de poupança, aportes, dias sem gasto encerrados, quizzes concluídos, pagamentos no prazo)
- **Evidência:** `challengeModels.test.js` › "medir" (8 casos); `challengeService.test.js` › "medição por modelo" (8 casos)

### Scenario 6: Conclusão paga o XP uma vez
Given um desafio que bate o alvo
When o progresso é atualizado
Then ele conclui e paga o XP uma vez só; se outra chamada já concluiu, não paga de novo
And evento que o modelo não escuta é ignorado e nada é regravado sem mudança
- **Evidência:** `challengeService.test.js` › "atualizarProgresso conclui e paga o XP uma vez só", "já concluído por outra chamada…", "evento que o modelo não escuta é ignorado", "não regrava quando nada mudou"

### Scenario 7: Fechamento do mês
Given o fim do mês
When o desafio é fechado
Then limite cumprido conclui no fechamento; não cumprido vira `NAO_CONCLUIDO` sem XP nem penalidade; limite não conclui antes do fim do mês
- **Evidência:** `challengeModels.test.js` › "REDUZIR_CATEGORIA: só conclui com o mês fechado…", "fechado e não cumprido…"; `challengeService.test.js` › "mês fechado sem cumprir vira NAO_CONCLUIDO…", "desafio de limite cumprido conclui no fechamento", "desafio de limite não conclui antes do fim do mês"

### Scenario 8: Leitura pela API
Given um usuário
When consulta o desafio atual ou o histórico
Then recebe o formato da API (título, alvo, atual, progresso, situação e dias restantes); o histórico vem do mais novo ao mais antigo
And com o módulo desligado, `null` e lista vazia; `limite` aceita 1 a 24 e rejeita o resto com 400
- **Evidência:** `challengeService.test.js` › "gera, mede e devolve o desafio no formato da API", "histórico lista do mais novo ao mais antigo", "histórico com módulo desligado vem vazio"; `gamificationRoutes.test.js` › "desafios usa 12 por padrão e aceita até 24", "desafios com limite=%s responde 400"

### Scenario 9: Job diário
Given usuários com o módulo ligado
When o job diário roda
Then fecha o mês anterior, gera o novo e conta o resultado em lotes; a falha de um usuário não para os outros
- **Evidência:** `challengeService.test.js` › "fecha o mês anterior, gera o novo e conta o resultado…", "conta os concluídos e anda em lotes"
