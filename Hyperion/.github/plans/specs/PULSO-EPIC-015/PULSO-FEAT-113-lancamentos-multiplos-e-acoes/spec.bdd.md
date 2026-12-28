# Spec BDD — Lançamentos múltiplos, desfazer e ações

> Testes em `Codigo/Pulso/api/tests/unit/services/chatbot/{quickAddParser,quickAddService,chatActionService,chatbotService}.test.js`, `Codigo/Pulso/api/tests/integration/chatbotRoutes.test.js`, `Codigo/Pulso/web/tests/unit/pages/chatbotPage.test.jsx` e `Codigo/Pulso/web/tests/unit/utils/chatbotUtils.test.js`.

## Feature: lote, desfazer e ações pelo chat

### Scenario 1: Vários lançamentos numa frase
Given "gastei 30 no almoço e 15 no café, 8,50 de ônibus; recebi 100 de reembolso"
When o chat interpreta a mensagem
Then devolve uma prévia por transação (3 despesas e 1 receita) e nada é gravado
And a vírgula decimal não separa itens e trecho sem valor continua a descrição anterior
- **Evidência:** `quickAddParser.test.js` › "vários lançamentos numa mensagem…", "a vírgula decimal não separa itens", "trecho sem valor continua a descrição anterior"

### Scenario 2: No máximo 5 por mensagem
Given uma frase ou resposta da IA com mais de 5 lançamentos
When as prévias são montadas
Then ficam só 5 e o texto avisa "Registro até 5 por mensagem, então deixei N de fora."
- **Evidência:** `quickAddParser.test.js` › "aceita no máximo 5 itens e conta os ignorados"; `chatbotService.test.js` › "corta em 5 e avisa quantos ficaram de fora"; `quickAddService.test.js` › "uma, várias e itens deixados de fora"

### Scenario 3: Confirmar todos ou só alguns
Given uma mensagem com duas prévias pendentes
When o usuário clica "Confirmar 2 lançamentos"
Then as pendentes são gravadas; um item que falha não impede os outros e aparece como aviso (ex.: "Data futura")
And a API aceita `previaIds` para confirmar só as escolhidas; erro inesperado vira "Não foi possível registrar este lançamento"
And a data da prévia é gravada no mesmo dia em São Paulo; uma segunda confirmação em paralelo responde `409`
- **Evidência:** `quickAddService.test.js` › "confirma só as prévias escolhidas", "falha em um lançamento não impede os outros e é reportada", "erro inesperado vira mensagem genérica (sem vazar detalhe)", "grava a data no mesmo dia em São Paulo", "duplo clique: a segunda confirmação em paralelo é recusada"; `chatbotPage.test.jsx` › "mostra falhas parciais ao confirmar vários lançamentos"

### Scenario 4: Desfazer o último lançamento
Given lançamentos confirmados pelo chat há menos de 24 h
When o usuário clica "Desfazer lançamento"
Then as transações do lote são excluídas pelo `transactionService.excluirTransacao`, as prévias ficam "Desfeito" e o botão some
And sem lote responde `404`; lote já desfeito, prazo de 24 h vencido ou lote que não é o último do usuário respondem `409`
And transação já excluída em outra tela é ignorada
- **Evidência:** `quickAddService.test.js` › "exclui as transações do lote e marca como desfeito", "transação já excluída em outra tela (404) é ignorada…", "sem lote (404), já desfeito (409), prazo vencido (409)", "só o último lote do usuário pode ser desfeito"; `chatbotRoutes.test.js` › "prazo de desfazer vencido responde 409"; `chatbotPage.test.jsx` › "mostra a prévia do lançamento e só grava ao confirmar; depois permite desfazer"; `chatbotUtils.test.js` › "podeDesfazer…", "idDoUltimoLoteDesfazivel…"

### Scenario 5: Aporte em meta
Given "guardar 200 na meta viagem" e uma única meta ativa "Viagem"
When o chat responde
Then mostra "Vou guardar R$ 200,00 na meta "Viagem". Confirma?" e só registra o aporte ao clicar "Confirmar", com os valores guardados no servidor
And depois de confirmado mostra "Registrado" e o link "Ver metas"
- **Evidência:** `chatActionService.test.js` › "busca só metas ativas do próprio usuário e monta a ação pendente", "registra o aporte com os valores guardados no servidor"; `chatbotService.test.js` › "aporte pronto guarda a ação pendente"; `chatbotPage.test.jsx` › "confirma um aporte proposto pelo assistente"

### Scenario 6: Aporte que precisa de resposta
Given um pedido de aporte
When falta o valor, não há metas ativas, o nome é ambíguo, não existe ou o valor passa do que falta
Then o chat pergunta ou explica ("Em qual meta? Você tem: …", "Não achei uma meta ativa com esse nome…", "Esse valor passa do que falta para a meta…") sem ação pendente
- **Evidência:** `chatActionService.test.js` › "nome exato, parecido, ambíguo e inexistente", "pede o valor quando falta ou é inválido", "sem metas ativas", "meta ambígua ou inexistente vira pergunta", "não deixa passar do que falta para a meta"; `chatbotService.test.js` › "aporte com pergunta pendente vira resposta comum"

### Scenario 7: Lembrete
Given "me lembra de pagar a internet dia 10, R$ 120"
When o chat responde
Then mostra a prévia com título, data e valor (opcional) e cria o lembrete só ao confirmar
And sem título ou sem data o chat pergunta o que falta
And ação já tratada, inexistente ou desconhecida é recusada; confirmação em paralelo é travada
- **Evidência:** `chatActionService.test.js` › "monta a ação com título limpo, data e valor", "valor é opcional", "pergunta o que falta", "cria o lembrete", "sem ação, já tratada ou desconhecida", "trava confirmação em paralelo e libera depois de falha"; `chatbotService.test.js` › "lembrete pronto e lembrete incompleto"

### Scenario 8: Consulta de dívida
Given "quanto eu devo pro João?"
When o chat responde
Then mostra o card "Dívidas em aberto" com os valores do próprio usuário ("Em aberto: te devem … e você deve …"), sem confirmação
And filtra por direção e pessoa, ignora saldo zerado e sem dívidas responde "Você não tem dívidas em aberto. 🎉"
- **Evidência:** `chatActionService.test.js` › "resume em aberto e ignora saldo zerado", "filtra por direção e por pessoa", "pessoa sem dívida e sem nenhuma dívida"; `chatbotService.test.js` › "dívida usa a consulta do servidor"; `chatbotPage.test.jsx` › "exibe dívidas, simulação e conteúdos como cartões…"
