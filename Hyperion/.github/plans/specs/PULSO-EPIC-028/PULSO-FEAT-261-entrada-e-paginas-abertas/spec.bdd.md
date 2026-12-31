# Spec BDD — Entrada, home e páginas abertas

**Cards:** PULSO-FEAT-261 · PULSO-TASK-320 a 322 · **Protótipo:** `telas/Home.dc.html`, `telas/Entrar.dc.html`, `telas/Termos.dc.html`

## Fora do escopo

- Comparativo, simulador, perguntas frequentes, demonstração, contato e convite: são do PULSO-EPIC-007
- Escolher o perfil e contar o saldo ao entrar pela primeira vez: são do onboarding
- Mudança no texto jurídico; só entra um resumo em cima de cada parte

## Feature: Homepage

### Scenario 1: Mês de exemplo
Given a homepage aberta
When a pessoa arrasta o dia, toca num acontecimento ou pede para ver o mês passar
Then o saldo e o acontecimento daquele dia aparecem
And nada anda sozinho sem ela pedir

### Scenario 2: Telas de exemplo
Given a parte "Mexe aí, é assim por dentro"
When a pessoa escolhe um assunto e uma tela
Then vê um exemplo com dados inventados
And só aparecem módulos que já existem

### Scenario 3: Compartilhar
Given o link do Pulso colado numa conversa
When o aplicativo monta a prévia
Then aparecem o título, a descrição e a imagem do Pulso

### Scenario 4: Abrir rápido
Given alguém que nunca entrou
When abre a homepage
Then o código da área logada não é baixado

### Scenario 5: Baixar o app
Given que ainda não existe APK publicado
When a pessoa chega em "Leva o Pulso no bolso"
Then a página diz que está a caminho, sem botão que não funciona

## Feature: Entrar

### Scenario 6: Gerenciador de senhas
Given uma senha guardada no navegador
When a pessoa abre "Entrar"
Then o navegador reconhece o email e a senha e preenche os dois

### Scenario 7: Erros de entrada
Given uma tentativa de entrar
When a senha está errada, a conta não foi confirmada ou houve muitas tentativas
Then a mensagem explica o que aconteceu e o que fazer
And a conta sem confirmar oferece mandar o email de novo

### Scenario 8: Criar conta
Given a página "Criar conta"
When a pessoa digita a senha
Then cada regra acende ao ser cumprida
And a senha é pedida uma vez, com o olho para conferir
And sem aceitar os termos a conta não é criada

### Scenario 9: Recuperar a senha
Given que a pessoa esqueceu a senha
When pede o link
Then a resposta não revela se existe conta com aquele email
And um link vencido oferece pedir outro

## Feature: Termos e privacidade

### Scenario 10: Ler
Given os termos ou a privacidade
When a pessoa abre
Then vê um índice, um resumo em cada parte e o texto completo com até 80 letras por linha
And pode esconder o texto completo e ficar só com o resumo
