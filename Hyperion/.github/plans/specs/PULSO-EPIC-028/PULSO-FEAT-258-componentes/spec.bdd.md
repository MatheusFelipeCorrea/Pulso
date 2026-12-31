# Spec BDD — Componentes novos

**Cards:** PULSO-FEAT-258 · PULSO-TASK-309 a 314 · **Protótipo:** `telas/Componentes.dc.html`, `telas/Estados.dc.html`

O design system que já existe evolui no lugar. Ninguém troca de componente: as telas atuais ganham o desenho novo por baixo.

## Feature: Componentes

### Scenario 1: Botões
Given um botão principal, suave, neutro ou de perigo
When ele aparece em qualquer tela
Then tem 44px de altura ou mais, texto em 4,5:1 e contorno visível no teclado
And desligado continua legível

### Scenario 2: Escolhas em chip
Given um grupo de chips
When a pessoa escolhe um
Then ele fica marcado também para o leitor de tela
And no modo de várias escolhas, tocar de novo desmarca

### Scenario 3: Interruptor
Given um interruptor
When ele está ligado ou desligado
Then a bolinha mostra um "certo" ou um "x", sem depender da cor

### Scenario 4: Arrastar com valor
Given um controle de arrastar
When a pessoa arrasta ou usa as setas do teclado
Then o valor aparece escrito e o leitor de tela lê o mesmo texto

### Scenario 5: Digitar valor
Given um campo de dinheiro
When a pessoa digita 1, 2, 3, 4
Then o campo mostra 12,34
And não passa de 999.999.999,99

### Scenario 6: Colar valor
Given "R$ 1.234,56", "1234,5", "1,234.56" ou "1234" copiado de outro lugar
When a pessoa cola no campo
Then o valor entra certo: 1.234,56, 1.234,50, 1.234,56 e 1.234,00
And colar um texto sem número não muda o campo

### Scenario 7: Janela
Given qualquer janela do sistema
When ela abre
Then tem capa com cor, desenho, título e o botão de fechar
And no computador abre no centro e no celular sobe de baixo
And nunca passa da altura da tela: o conteúdo rola e o rodapé fica à vista

### Scenario 8: Fechar a janela sem querer
Given uma janela aberta
When a pessoa seleciona um texto e solta o mouse fora dela
Then a janela continua aberta
And clicar no fundo, no fechar ou apertar Esc fecha, e o foco volta para quem abriu

### Scenario 9: Aviso com desfazer
Given uma ação que dá para desfazer
When o aviso aparece
Then ele fica 8 segundos, com o botão da ação, e avisa o leitor de tela sem roubar o foco
And o tempo para enquanto o mouse ou o foco está em cima

### Scenario 10: Vazio e erro
Given uma tela sem dados ou que não carregou
When o estado aparece
Then o Pulsinho explica em uma frase e há um botão para o próximo passo

### Scenario 11: Sem internet
Given o Pulso aberto
When a internet cai
Then uma faixa avisa que nada novo é salvo
And some sozinha quando a conexão volta
