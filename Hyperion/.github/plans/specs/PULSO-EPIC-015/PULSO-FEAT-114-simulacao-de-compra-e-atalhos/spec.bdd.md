# Spec BDD — Simulação de compra e atalhos por perfil

> Testes em `Codigo/Pulso/api/tests/unit/services/chatbot/{purchaseSimulationService,quickAddParser,chatShortcutService,chatbotService}.test.js`, `Codigo/Pulso/api/tests/integration/chatbotRoutes.test.js` e `Codigo/Pulso/web/tests/unit/pages/chatbotPage.test.jsx`.

## Feature: simulação de compra

### Scenario 1: Compra parcelada calculada pelo servidor
Given "posso comprar algo de 3000 em 10x?"
When o chat responde
Then a simulação sai do servidor, sem chamar a IA, com `tipo: "simulacao"`, 10 parcelas e o veredito
And o card "Simulação de compra" mostra compra, total, sobra mensal, parcela na sobra e comprometimento da renda
- **Evidência:** `chatbotService.test.js` › "simulação com valor na frase é calculada pelo servidor, sem IA"; `quickAddParser.test.js` › "valor, parcelas e juros", ""12 vezes" e "parcelas""; `chatbotPage.test.jsx` › "exibe dívidas, simulação e conteúdos como cartões…"

### Scenario 2: Conta da parcela
Given uma compra à vista, parcelada sem juros ou com juros
When a parcela é calculada
Then à vista a parcela é o valor; sem juros divide o valor; com juros usa a tabela Price e mostra o juro total
- **Evidência:** `purchaseSimulationService.test.js` › "à vista: parcela = valor, sem juros", "parcelado sem juros divide o valor", "parcelado com juros usa a tabela Price"; `quickAddParser.test.js` › "à vista quando não há parcelas"

### Scenario 3: Veredito
Given a sobra mensal e a renda do usuário
When a parcela é comparada
Then é "Apertado" se passa de 70% da sobra ou de 30% da renda; "Não cabe" se passa da sobra ou a sobra é negativa; senão "Cabe"
And o texto mostra veredito, parcela e em quantos meses a sobra junta o valor
- **Evidência:** `purchaseSimulationService.test.js` › "Apertado quando a parcela passa de 70% da sobra", "Apertado quando compromete mais de 30% da renda…", "Não cabe quando a parcela passa da sobra", "Não cabe com sobra negativa…", "o texto mostra veredito, parcela e meses para juntar"

### Scenario 4: Base da conta
Given o histórico do usuário
When a sobra e a renda de referência são calculadas
Then usam a média dos 3 meses anteriores; sem receita, a renda planejada do perfil
- **Evidência:** `purchaseSimulationService.test.js` › "média dos 3 meses anteriores", "sem receita usa a renda planejada do perfil"

### Scenario 5: Dados insuficientes ou inválidos
Given um usuário sem renda e sem sobra
When simula uma compra
Then não há veredito e o texto explica que precisa de pelo menos um mês de receitas e despesas
And valor ausente, parcelas fora de 1 a 120 ou juros fora de 0% a 30% viram pergunta
- **Evidência:** `purchaseSimulationService.test.js` › "sem histórico nenhum não dá veredito", "aceita e normaliza"; `chatbotService.test.js` › "simulação da IA sem valor devolve a pergunta", "simulação da IA (sem valor na frase) usa os números da IA validados", "simulação por regras"

## Feature: atalhos por perfil

### Scenario 6: Atalhos escolhidos pelo perfil
Given o perfil do usuário
When `GET /api/chatbot/atalhos` é chamado
Then usuário sem dados recebe só os básicos; "Meu orçamento" só com categoria perto do limite (≥ 80%); "Saldo de VA/VR" para quem usa VA/VR; "Minhas dívidas" para quem tem dívida em aberto
And vêm no máximo 6, por prioridade, só com `id`, `rotulo` e `mensagem`
- **Evidência:** `chatShortcutService.test.js` › "usuário sem dados recebe só os atalhos básicos", "mostra orçamento só quando há categoria perto do limite", "mostra VA/VR conforme o perfil e dívidas conforme o extra", "limita a 6 e ordena por prioridade, sem expor campos internos"; `chatbotService.test.js` › "combina o perfil com a existência de dívidas"; `chatbotRoutes.test.js` › "devolve os atalhos do perfil"

### Scenario 7: Clicar no atalho
Given o chat vazio com os atalhos
When o usuário clica num atalho
Then a mensagem do atalho é enviada como se ele tivesse escrito
- **Evidência:** `chatbotPage.test.jsx` › "mostra boas-vindas com os atalhos do perfil e envia o atalho clicado"
