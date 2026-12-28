# Spec BDD — Sugestões acionáveis

> Testes em `Codigo/Pulso/api/tests/unit/services/insights/{insightExtras,insightActionService,insightPanelService}.test.js`, `Codigo/Pulso/api/tests/integration/insightRoutes.test.js` e `Codigo/Pulso/web/tests/unit/pages/insightsPage.test.jsx`.

## Feature: Aplicar sugestão

### Scenario 1: Candidatas calculadas por regras
Given o contexto do mês
When as sugestões acionáveis são montadas
Then categoria que subiu 15% ou mais e ainda não tem limite vira `ORCAMENTO` (sem repetir orçamento existente)
And sem meta de reserva e com sobra vira `META` de reserva de emergência
And assinatura barata do mês corrente vira `LEMBRETE` (aluguel e mês fechado não geram)
- **Evidência:** `insightExtras.test.js` › "sugere orçamento para categoria que subiu 15%+…", "não repete orçamento que já existe", "sugere reserva de emergência só se há sobra…", "cria lembrete para assinaturas baratas do mês corrente (não para aluguel)", "mês fechado não gera lembretes"

### Scenario 2: Criar pelo serviço de cada tela
Given uma sugestão pendente
When ela é aplicada
Then o orçamento novo é gravado sem reescrever os limites que já existem; a meta é criada com prazo de 12 meses e a descrição de origem; o lembrete usa os parâmetros guardados no painel exibido
- **Evidência:** `insightActionService.test.js` › "orçamento: grava só o limite novo com o valor exibido no painel", "meta: cria com prazo futuro de 12 meses e descrição de origem", "lembrete: cria com os parâmetros guardados pelo servidor"; `insightFlow.test.js` › "aplica exatamente o limite exibido no painel"

### Scenario 3: Recusas
Given uma sugestão de orçamento cuja categoria já ganhou limite
When ela é aplicada
Then responde `409` "Essa categoria já tem orçamento neste mês"
And chave que não existe mais, painel sem dados ou chave sem ação respondem `404` "Essa sugestão não está mais disponível"; chave, mês ou tipo inválidos respondem `400`
And aplicar em mês diferente do atual responde `400`; orçamento criado entre a geração e o clique responde `409`
- **Evidência:** `insightActionService.test.js` › "orçamento: recusa quando a categoria já ganhou limite…", "chave que não existe, painel sem dados ou chave sem ação resultam em 404", "valida chave e mês", "tipo de ação desconhecido é recusado", "revalida pré-condições de meta e lembrete"; `insightFlow.test.js` › "orçamento criado entre a geração e a aplicação responde 409"; `insightRoutes.test.js` › "sugestões: valida mês e chave e usa o usuário do token"

### Scenario 4: Aplicar é idempotente
Given uma sugestão já aplicada
When ela é aplicada de novo
Then devolve o resultado anterior com `jaAplicada: true`, sem criar de novo
And uma sugestão dispensada ainda pode ser aplicada depois
And duas aplicações simultâneas criam uma única meta
- **Evidência:** `insightActionService.test.js` › "é idempotente: já aplicada devolve o resultado anterior…", "sugestão dispensada ainda pode ser aplicada depois", "duas aplicações simultâneas criam uma única meta"; `insightFlow.test.js` › "cliques simultâneos criam uma única meta"

### Scenario 5: Dispensar
Given uma sugestão pendente
When ela é dispensada
Then fica `DISPENSADA`; uma sugestão já aplicada não é desfeita
And chave fora do painel guardado responde `404`
- **Evidência:** `insightActionService.test.js` › "marca como dispensada", "não desfaz uma sugestão já aplicada", "chave fora do painel guardado responde 404"

### Scenario 6: Status sobrevive ao painel guardado
Given sugestões aplicadas ou dispensadas
When o painel é lido de novo
Then cada sugestão traz o `status` e o `referenciaId` guardados pela chave
- **Evidência:** `insightPanelService.test.js` › "segundo acesso usa o painel guardado e mescla o status das sugestões"

### Scenario 7: Confirmação na tela
Given a sugestão "Crie um limite para Moradia"
When o usuário clica em "Aplicar sugestão"
Then abre a janela com "Criar orçamento de R$ 700,00 para Moradia em 2026-12" e nada é chamado até "Confirmar"
And ao confirmar aparece "Sugestão aplicada!", o selo "Aplicada" e o link "Ver onde foi criada" para `/budget`; "Cancelar" não cria nada
- **Evidência:** `insightsPage.test.jsx` › "aplica a sugestão só depois de confirmar no modal", "cancelar o modal não cria nada"

### Scenario 8: Recusa mantém a janela aberta
Given a API recusando com `409`
When o usuário confirma
Then a janela continua aberta com o motivo em um alerta
- **Evidência:** `insightsPage.test.jsx` › "mantém o modal aberto e mostra o motivo quando a API recusa a sugestão"

### Scenario 9: Dispensar e mês passado na tela
Given a lista de sugestões
When o usuário clica em "Dispensar"
Then a sugestão mostra "Dispensada"
And em um mês passado não há botão "Aplicar sugestão" e aparece "sugestões só para consulta"
And enquanto outro mês carrega ou o painel é regenerado, aplicar e dispensar ficam desabilitados e usam o mês do painel exibido
- **Evidência:** `insightsPage.test.jsx` › "dispensa uma sugestão", 'usa o mês da URL e mostra o selo "por regras"…', "desabilita as ações das sugestões enquanto outro mês carrega", "desabilita as ações das sugestões durante a regeneração", "envia o mês do painel e não altera o painel de outro mês"
