# Spec BDD — Conteúdos do YouTube sob pedido

> Testes em `Codigo/Pulso/api/tests/unit/services/chatbot/{educationService,chatbotService}.test.js`, `Codigo/Pulso/api/tests/unit/providers/youtubeProvider.test.js` e `Codigo/Pulso/web/tests/unit/pages/chatbotPage.test.jsx`.

## Feature: vídeos de educação financeira só quando o usuário pede

### Scenario 1: Pedido explícito
Given um usuário que escreve "me indica um vídeo sobre orçamento" (ou "tem algum curso bom?", "me recomenda um canal", "sugira um livro")
When o chat recebe a mensagem
Then o servidor monta vídeos ou links sem chamar a IA e responde "Separei alguns vídeos de educação financeira com base nos seus gastos:" com `tipo: "conteudo"`
- **Evidência:** `educationService.test.js` › "reconhece %j"; `chatbotService.test.js` › "pedido de conteúdo monta vídeos/links no servidor sem chamar a IA (RN-179)"

### Scenario 2: Sem pedido, sem conteúdo
Given uma pergunta comum ("quanto gastei este mês?", "qual meu saldo", "como está meu orçamento?", "gastei 200 no curso de inglês", "comprei um livro de 50")
When o chat responde
Then a resposta não traz vídeos nem links, mesmo que a IA devolva o tipo `conteudo`
And links escritos pela IA no texto são removidos
- **Evidência:** `educationService.test.js` › "não dispara em %j"; `chatbotService.test.js` › ""conteudo" sem pedido do usuário não gera vídeos (só texto)", "links no texto da IA são removidos"

### Scenario 3: Temas escolhidos pelos gastos
Given o perfil do usuário
When os temas são definidos
Then entram saldo negativo, orçamento estourado, "como economizar em <maior categoria>", metas e VA/VR, sempre com "educação financeira para iniciantes"
And o tema citado no próprio pedido ("sobre orçamento") vem antes dos temas do perfil; perfil vazio cai só no tema geral; no máximo 3 temas
And o vídeo devolvido pelo YouTube é filtrado pelo título e canal
- **Evidência:** `educationService.test.js` › "usa saldo negativo, orçamento estourado, maior categoria, metas e VA/VR", "perfil vazio cai no tema geral", "filtra temas proibidos vindos da IA e limita a 3 temas", "usa o tema do pedido e descarta vídeo proibido"

### Scenario 4: Temas proibidos
Given temas como "bitcoin para iniciantes", "como ganhar com apostas", "day trade com alavancagem" ou "ficar rico rápido"
When os temas são filtrados
Then são descartados; "como montar um orçamento" e "reserva de emergência" passam
- **Evidência:** `educationService.test.js` › "temaPermitido" (bloqueia / libera), "remove links de dentro do tema da IA"

### Scenario 5: Busca segura na YouTube Data API
Given a `YOUTUBE_API_KEY` configurada
When um tema é buscado
Then a chamada usa `safeSearch=strict`, `relevanceLanguage=pt`, `regionCode=BR` e a chave no header
And itens sem id de vídeo válido são descartados e o resultado fica em cache por tema
- **Evidência:** `youtubeProvider.test.js` › "busca com safeSearch estrito, português do Brasil e a chave no header", "descarta itens sem id de vídeo válido", "guarda em cache por tema (sem repetir a chamada)"

### Scenario 6: Sem chave ou sem cota
Given a chave ausente, erro HTTP/cota, falha de rede ou timeout
When o chat busca os vídeos
Then devolve links de busca do YouTube para os mesmos temas e o texto fala em "buscas"
And a chave não aparece no log e o erro não entra no cache
- **Evidência:** `youtubeProvider.test.js` › "sem chave não chama a rede e devolve null", "erro de cota/HTTP devolve null e não guarda em cache", "falha de rede ou timeout devolve null sem expor a chave", "monta o link de busca com o tema codificado"; `educationService.test.js` › "sem vídeos da API devolve links de busca (fallback)", "mistura: vídeo quando há, link quando não há"; `chatbotService.test.js` › "sem vídeos (YouTube indisponível) fala em buscas"

### Scenario 7: Cards de vídeo na tela
Given uma resposta com vídeos e links
When a mensagem é exibida
Then cada vídeo vira um link com título e canal, e cada tema sem vídeo vira "Buscar no YouTube"
And os links abrem em nova aba com `rel="noopener"`
- **Evidência:** `chatbotPage.test.jsx` › "exibe dívidas, simulação e conteúdos como cartões; links abrem em nova aba"
