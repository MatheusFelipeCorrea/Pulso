# Spec BDD — Dia a dia

**Cards:** PULSO-FEAT-262 · PULSO-TASK-323 a 326 · **Protótipo:** `telas/Carteira.dc.html`, `telas/Transacoes.dc.html`, `telas/Categorias.dc.html`, `telas/Calendario.dc.html`

## Fora do escopo

- Cartões, veículos, casa, "Esperando você", saldo previsto e "Quando eu te aviso": dependem de módulos que ainda não existem
- Mudança de dados ou de rotas da API

## Feature: Início

### Scenario 1: Resumo do mês
Given uma pessoa logada
When abre o Início
Then vê o disponível no mês sem a poupança, quanto entrou, quanto saiu e o dia a dia
And os números são os mesmos de antes para a mesma conta
And "Ver relatório" abre Relatórios no mês escolhido

### Scenario 2: Dia a dia sem mouse
Given o gráfico do mês em foco
When a pessoa usa as setas
Then cada dia aparece escrito, com o que entrou e o que saiu

### Scenario 3: Carteira
Given dinheiro, vales e poupança
When a pessoa toca num cartão
Then ele vem para a frente e explica o saldo
And a poupança só aparece quando teve movimento no mês

### Scenario 4: Orçamento estourado
Given categorias que passaram do limite
When o Início abre
Then a que mais passou em reais fica em destaque e as outras em uma frase
And fechar o aviso vale só para aquele mês

### Scenario 5: Falha ao carregar
Given que a API não respondeu
When a pessoa abre o Início
Then vê o erro com "tentar de novo", nunca zeros que parecem verdade

## Feature: Transações

### Scenario 6: Filtrar
Given a lista do mês
When a pessoa toca num recurso, categoria ou tipo, busca ou escolhe um dia no gráfico
Then a lista muda na hora
And tocar de novo tira o filtro
And "Limpar filtros" volta ao mês atual

### Scenario 7: Lista longa
Given mais de 40 transações
When a pessoa toca em "Ver mais"
Then as próximas entram embaixo, sem repetir
And editar uma lá embaixo não volta a lista para o começo
And o total de uma semana só aparece quando ela está completa

### Scenario 8: Lançar, editar e apagar
Given a janela de transação
When a pessoa cria, edita, transfere, repete ou exclui
Then funciona como antes
And vale que não serve para a categoria aparece desligado e avisado

## Feature: Categorias, tags e importação

### Scenario 9: Categoria nova
Given a janela de categoria
When a pessoa escolhe ícone e cor
Then vê o resultado na hora e escolhe quais vales aceita

### Scenario 10: Importar
Given um extrato PDF, OFX, CSV ou XLSX
When a pessoa escolhe de onde é e envia, clicando ou soltando o arquivo
Then confere linha por linha antes
And nada é gravado sem a sua confirmação
And as repetidas ficam de fora, marcadas

## Feature: Calendário

### Scenario 11: Mês e dia
Given o calendário
When a pessoa anda pelos dias com o mouse ou as setas
Then cada dia diz o que entrou, o que saiu e quantos lembretes tem
And o quadro ao lado mostra tudo daquele dia

### Scenario 12: O que vem por aí
Given lembretes anotados
When a pessoa abre o calendário
Then vê a próxima conta, os próximos 7 dias e a lista por prazo
And marca como paga, edita ou exclui dali mesmo

### Scenario 13: Repetir no dia 31
Given um lembrete que vence no dia 29, 30 ou 31
When a pessoa liga "Repetir todo mês"
Then ele repete no dia 28, o último que existe em todo mês

### Scenario 14: Google Agenda
Given a conta do Google
When a pessoa conecta, desconecta ou envia os lembretes antigos
Then funciona como antes, e a luz do botão diz se está conectado
