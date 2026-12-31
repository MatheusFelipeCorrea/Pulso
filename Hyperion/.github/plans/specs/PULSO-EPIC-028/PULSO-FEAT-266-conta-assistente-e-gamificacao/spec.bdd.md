# Spec BDD — Conta, assistente e gamificação

**Cards:** PULSO-FEAT-266 · PULSO-TASK-337 a 340 · **Protótipo:** `telas/Perfil.dc.html`, `telas/Configuracoes.dc.html`, `telas/Notificacoes.dc.html`, `telas/Assistente.dc.html`, `telas/Papo.dc.html`, `telas/Gamificacao.dc.html`, `telas/GmConq.dc.html`

## Fora do escopo

- Duas etapas, digital, chave Pix, avisos por email e horário de silêncio: precisam de dados que ainda não existem
- Fixar conversa, voz e o que o assistente lembra: idem
- Missões da semana, protetor de sequência e coleção: idem

## Feature: Perfil e Configurações

### Scenario 1: Achar um ajuste
Given a tela de Configurações com um cartão por assunto
When a pessoa busca "senha", "salário" ou "modo noturno"
Then só o assunto certo fica na tela, com ou sem acento

### Scenario 2: O que você usa
Given um módulo ligado
When a pessoa desliga
Then ele some do menu neste aparelho e nada é apagado
And um grupo do menu sem nenhum módulo some também

### Scenario 3: Excluir a conta
Given a janela de excluir a conta
When a pessoa não digita a senha, ou EXCLUIR se não tem senha
Then o botão continua travado

### Scenario 4: Aparelhos
Given a conta aberta em vários aparelhos
When a pessoa sai de um deles
Then ele some da lista, e o aparelho dela nunca oferece "Sair"

## Feature: Notificações

### Scenario 5: Ler e resolver
Given avisos de hoje, de ontem e mais antigos
When a pessoa abre Notificações
Then vê os avisos separados por dia e cada um com a sua ação
And tocar na ação leva ao lugar certo e marca como lido

### Scenario 6: Tempo real
Given a conta aberta em duas abas ou aparelhos
When um aviso é lido em um deles
Then o sino e a página se acertam nos dois

## Feature: Assistente

### Scenario 7: Anotar por texto ou foto
Given um gasto contado por mensagem ou por foto do cupom
When o assistente responde
Then mostra a prévia e só grava depois de "Confirmar"
And dá pra desfazer por 24 horas

### Scenario 8: Conversas guardadas
Given várias conversas
When a pessoa busca, renomeia ou exclui
Then a lista acompanha, e excluir pede confirmação

### Scenario 9: Em qualquer tela
Given o Pulsinho no canto
When a pessoa toca nele
Then conversa sem sair da tela, e pode esconder ou trazer de volta

## Feature: Gamificação

### Scenario 10: Hoje
Given o jogo ligado
When a tela abre
Then mostra elo, quiz, desafio, dica, sequência e de onde veio o XP
And uma parte que falha não derruba as outras

### Scenario 11: Conquistas e ranking em abas
Given o catálogo de conquistas
When a pessoa filtra ou busca
Then a lista muda na hora e cada medalha abre o detalhe
And o XP e as conquistas de antes continuam iguais

### Scenario 12: Quiz pelo teclado
Given uma pergunta aberta
When a pessoa usa 1 a 4 ou A a D e Enter
Then responde e avança, e Enter em cima de "Fechar" só fecha

### Scenario 13: Desligado
Given o jogo desligado
When a pessoa abre Gamificação
Then vê um convite pra ligar, e o que ganhou continua guardado
