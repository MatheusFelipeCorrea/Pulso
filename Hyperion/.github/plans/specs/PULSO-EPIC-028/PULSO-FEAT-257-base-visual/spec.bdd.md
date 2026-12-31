# Spec BDD — Base visual: cores, letra, espaço e movimento

**Cards:** PULSO-FEAT-257 · PULSO-TASK-306, 307 e 308 · **Protótipo:** `telas/Componentes.dc.html`

Os valores saem do protótipo aprovado. Os nomes de variável que já existem continuam valendo; só muda o valor. Os nomes novos entram ao lado.

## Fora do escopo

- Redesenhar telas (PULSO-FEAT-261 a 266)
- Cores próprias do PDF de relatórios, dos logotipos de terceiros e das miniaturas de tela na homepage

## Feature: Base visual

### Scenario 1: Cores do protótipo nos dois temas
Given a folha de variáveis do design system
When o tema claro ou o escuro está ativo
Then fundo, cartão, textos, borda, trilho, realce, roxo, verde, âmbar e perigo têm os valores do protótipo
And existem as 10 cores de módulo, com a versão clara e a escura

### Scenario 2: Contraste de texto
Given os pares de texto e fundo usados no sistema
When o contraste é calculado nos dois temas
Then todo par de texto normal fica em 4,5:1 ou mais
And texto branco sobre botão e cor cheia também

### Scenario 3: Tema escolhido ou o do aparelho
Given uma pessoa que nunca escolheu tema
When o aparelho está no escuro
Then o Pulso abre no escuro
And se ela escolher claro, continua claro mesmo com o aparelho no escuro

### Scenario 4: Cor escrita à mão
Given o código do site
When um arquivo do design system tem cor escrita à mão
Then o teste falha
And nas outras telas a quantidade por arquivo só pode cair, até zerar na PULSO-FEAT-267

### Scenario 5: Letra servida pelo próprio site
Given uma pessoa sem acesso ao Google Fonts
When ela abre o Pulso
Then títulos e números grandes aparecem em Funnel Display e o resto em Funnel Sans
And nenhum pedido sai para servidor de fonte de terceiros

### Scenario 6: Escala de letra
Given as folhas de estilo e os componentes
When um tamanho de letra está fora de 13, 14, 15, 16, 18, 21, 26, 34, 46 e 58
Then o teste falha e diz o arquivo e a linha
And só escapam as miniaturas desenhadas da homepage, que são ilustração

### Scenario 7: Números alinhados
Given uma lista com valores em dinheiro
When os valores aparecem um embaixo do outro
Then os algarismos têm a mesma largura

### Scenario 8: Movimento
Given as animações do sistema
When uma transição acontece
Then ela usa 200, 320 ou 420 ms e uma das duas curvas do protótipo
And o clique vale na hora, sem esperar a animação

### Scenario 9: Quem pediu menos movimento
Given uma pessoa com redução de movimento ligada no aparelho
When ela usa o Pulso
Then nada anda, conta nem pisca sozinho, nem a rolagem feita pelo código
And se ela mudar a opção com o Pulso aberto, a mudança vale na hora
