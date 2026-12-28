# Spec BDD — Lançamento rápido por texto

> Testes em `Codigo/Pulso/api/tests/unit/services/chatbot/{quickAddParser,quickAddService,chatbotService}.test.js`, `Codigo/Pulso/api/tests/integration/chatbotRoutes.test.js`, `Codigo/Pulso/web/tests/unit/pages/chatbotPage.test.jsx` e `Codigo/Pulso/web/tests/unit/components/chatbotFloating.test.jsx`.

## Feature: lançamento com prévia e confirmação

### Scenario 1: Frase vira prévia
Given a mensagem "gastei 45 no almoço"
When o chat responde
Then vem `tipo: "lancamentos"` com a prévia DESPESA, R$ 45,00, "Almoço", categoria do usuário, recurso e data de hoje, status `PENDENTE`
And o texto é do servidor ("Entendi: Despesa de R$ 45,00 (Almoço). Confira e confirme para registrar."), mesmo que a IA escreva outro valor
And nada é gravado ainda
- **Evidência:** `chatbotService.test.js` › "vira prévia com texto do servidor", "sem itens da IA, usa o parser local"; `quickAddService.test.js` › "monta prévia com categoria da IA e guarda o id só no servidor"

### Scenario 2: Parser local
Given frases como "recebi 1500 de salário", "paguei 32,90 de uber no VR", "R$ 1.200 ontem" ou "gastei 30 no mercado no vale alimentação"
When o parser lê a frase
Then entende tipo, valor, descrição, data relativa e recurso
And "quanto gastei com alimentação este mês?", "qual meu saldo" e "45 reais" não viram lançamento
- **Evidência:** `quickAddParser.test.js` › "despesa simples…", "receita…", "valor com vírgula e recurso…", "aceita R$, milhar e "ontem"", "anteontem e "dia 10"", "reconhece vale alimentação e transporte por extenso", "não trata %j como lançamento"

### Scenario 3: Categoria, recurso e data resolvidos no servidor
Given um rascunho de lançamento
When a prévia é montada
Then a categoria é a indicada (exata ou parcial) entre as do usuário; sem ela, a sugestão por histórico; sem sugestão, "Outros"
And usuário sem categorias recebe as padrão; sem nenhuma categoria a prévia avisa e não deixa confirmar
And benefício incompatível volta para Dinheiro com o aviso "<Categoria> não aceita esse benefício, então usei Dinheiro."
And data futura ou de mais de 366 dias atrás vira hoje; a descrição é limpa (sem links e controles, até 100 caracteres)
- **Evidência:** `quickAddService.test.js` › "exata, parcial e nome curto demais", "sem categoria da IA usa a sugestão; sem sugestão cai em Outros", "sem nenhuma categoria alerta e não deixa confirmar", "usuário sem categorias recebe as padrão", "benefício incompatível com a categoria volta para Dinheiro com aviso", "ajusta datas futuras e muito antigas para hoje e limpa a descrição"

### Scenario 4: Valor faltando
Given uma intenção de lançamento sem valor
When o chat não consegue montar nenhuma prévia
Then pergunta o valor ("Qual foi o valor e o que foi? Por exemplo: "gastei 45 no almoço".") sem card de prévia
- **Evidência:** `chatbotService.test.js` › "sem nenhuma prévia pergunta o que falta"

### Scenario 5: Confirmar grava pela mesma regra da tela de Transações
Given uma prévia pendente
When o usuário clica "Confirmar"
Then o cliente envia só `conversaId`, `mensagemId` e `previaIds` (valores no corpo → `400`)
And o servidor cria a transação com os valores guardados na prévia via `transactionService.criarTransacao`, marca `CONFIRMADA` e a tela mostra "Registrado" e "Lançamento registrado!"
And mensagem de outro usuário responde `404`; sem pendentes responde `409`; duplo clique em paralelo é recusado
- **Evidência:** `quickAddService.test.js` › "cria só o que o servidor guardou e registra o lote", "mensagem sem prévias (404) e sem pendentes (409)", "duplo clique: a segunda confirmação em paralelo é recusada"; `chatbotRoutes.test.js` › "confirma prévias com o corpo validado", "não aceita valores no corpo (só ids) e valida os ids", "mensagem de outro usuário responde 404"; `chatbotPage.test.jsx` › "mostra a prévia do lançamento e só grava ao confirmar…"

### Scenario 6: Descartar não grava
Given uma prévia pendente
When o usuário clica "Descartar"
Then a prévia fica "Descartado" e nenhuma transação é criada
- **Evidência:** `quickAddService.test.js` › "marca prévias e ação pendentes como descartadas"; `chatbotPage.test.jsx` › "descartar a prévia não grava nada"

### Scenario 7: Lançamento rápido no Dashboard
Given o Dashboard
When o usuário clica "Lançamento rápido" e escreve "gastei 45 no almoço"
Then a janela mostra os exemplos de frase, usa (ou cria no primeiro envio) a conversa fixa "Lançamentos rápidos" e exibe a prévia
And ao confirmar, mostra "Lançamento registrado!" e avisa o Dashboard para recarregar
And fechada, a janela não chama a API
- **Evidência:** `chatbotFloating.test.jsx` › "cria a conversa fixa no primeiro envio, mostra a prévia e avisa o Dashboard ao confirmar", "reaproveita a conversa de lançamentos rápidos que já existe", "não monta nada (nem chama a API) enquanto está fechado"
