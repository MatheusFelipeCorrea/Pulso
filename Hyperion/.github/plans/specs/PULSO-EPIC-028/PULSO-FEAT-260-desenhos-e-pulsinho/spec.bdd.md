# Spec BDD — Desenhos e Pulsinho

**Cards:** PULSO-FEAT-260 · PULSO-TASK-318 e 319 · **Protótipo:** `telas/DsMeta.dc.html`, `DsViagem`, `DsCompra`, `DsGrupo`, `Papo`

## Feature: Desenhos

### Scenario 1: Desenhos de janela e quadro
Given os 51 desenhos do protótipo em `components/illustrations/desenhos/`
When uma tela usa um deles
Then só ele entra no pacote da tela
And o leitor de tela ignora, a não ser que receba um título

### Scenario 2: Cenas de capa
Given as 86 cenas para meta, viagem, compra e grupo
When um cartão mostra uma cena
Then só o arquivo daquela cena é baixado
And enquanto carrega há um fundo neutro no mesmo tamanho

### Scenario 3: Cena que combina com o nome
Given o nome "Viagem para o Chile"
When a pessoa não escolheu imagem
Then a cena dos Andes é sugerida
And um nome que não combina com nada fica sem sugestão, sem inventar

### Scenario 4: Pulsinho
Given os humores feliz, curioso, preocupado, dormindo e comemorando
When um humor desconhecido é pedido
Then aparece o feliz, sem quebrar a tela
And com redução de movimento ele fica parado
