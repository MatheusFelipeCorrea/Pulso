# Spec BDD — Interface do chat

> Testes em `Codigo/Pulso/web/tests/unit/pages/chatbotPage.test.jsx`, `Codigo/Pulso/web/tests/unit/components/chatbotFloating.test.jsx` e `Codigo/Pulso/web/tests/unit/utils/chatbotUtils.test.js`.

## Feature: tela /chatbot e assistente flutuante

### Scenario 1: Boas-vindas com atalhos
Given um usuário sem conversa aberta
When abre `/chatbot`
Then vê "Como posso ajudar?" com os atalhos do perfil
And clicar num atalho envia a pergunta dele e a conversa nova entra no topo da lista "Conversas"
- **Evidência:** `chatbotPage.test.jsx` › "mostra boas-vindas com os atalhos do perfil e envia o atalho clicado"

### Scenario 2: Continuar uma conversa do histórico
Given conversas na lista lateral
When o usuário abre uma e envia "e os gastos?" com Enter
Then as mensagens da conversa aparecem, o envio usa o mesmo `conversaId` e a caixa fica vazia
And a lista é agrupada em Hoje, Ontem, Últimos 7 dias e Mais antigas, sem grupos vazios
- **Evidência:** `chatbotPage.test.jsx` › "abre uma conversa do histórico e continua nela"; `chatbotUtils.test.js` › "separa em Hoje, Ontem, Últimos 7 dias e Mais antigas, sem grupos vazios"

### Scenario 3: Pergunta vinda de link
Given a URL `/chatbot?pergunta=Me indique conteúdos`
When a tela abre
Then a caixa vem preenchida e nada é enviado até o usuário enviar
And o parâmetro é consumido uma vez e não volta a preencher o campo ao trocar de conversa
- **Evidência:** `chatbotPage.test.jsx` › "preenche a caixa com a pergunta da URL sem enviar", "consome a pergunta da URL uma vez e não a repete em outras conversas"

### Scenario 4: Falha no envio
Given o envio falha com `429`
When o usuário envia "oi"
Then aparece "Muitas mensagens seguidas. Aguarde um minuto e tente de novo." e o texto volta para a caixa
And uma conversa que não abre mostra a mensagem da API no lugar das mensagens
- **Evidência:** `chatbotPage.test.jsx` › "devolve o texto à caixa e avisa quando o envio falha", "avisa quando o histórico não abre"; `chatbotUtils.test.js` › "429, mensagem da API e padrão"

### Scenario 5: Renomear e excluir conversa
Given uma conversa "Meu saldo"
When o usuário escolhe "Renomear conversa Meu saldo" e salva "Orçamento de janeiro"
Then a lista mostra o novo título
When escolhe "Excluir conversa Meu saldo"
Then nada é apagado até confirmar "Excluir"; depois aparece "Conversa excluída." e ela some da lista
- **Evidência:** `chatbotPage.test.jsx` › "renomeia uma conversa", "exclui uma conversa depois da confirmação"

### Scenario 6: Texto puro e modo limitado
Given uma resposta do assistente com `<img src=x onerror=alert(1)> <b>oi</b>`
When a mensagem é exibida
Then o conteúdo aparece como texto, sem criar elementos HTML
And resposta com `limitado: true` mostra o selo "Modo limitado"
- **Evidência:** `chatbotPage.test.jsx` › "renderiza o texto do assistente como texto puro (sem HTML)", 'selo "Modo limitado" quando a IA está fora do ar'

### Scenario 7: Cards dentro do chat
Given respostas de dívida, simulação e conteúdo
When a conversa é aberta
Then aparecem os cartões "Dívidas em aberto", "Simulação de compra" e os vídeos/links do YouTube
- **Evidência:** `chatbotPage.test.jsx` › "exibe dívidas, simulação e conteúdos como cartões; links abrem em nova aba"

### Scenario 8: Assistente flutuante
Given o Dashboard autenticado
When o usuário clica "Abrir assistente", conversa e clica "Fechar assistente"
Then o painel "Assistente Pulso" abre, responde e fecha mantendo o botão
And antes da primeira abertura nenhuma chamada à API é feita
And o painel tem "Abrir em tela cheia" para `/chatbot`, e o botão aparece só em `/dashboard`
- **Evidência:** `chatbotFloating.test.jsx` › "não chama a API enquanto o assistente nunca foi aberto", "abre o painel, conversa e fecha mantendo o botão", "tem link para a tela cheia e só aparece no dashboard"
