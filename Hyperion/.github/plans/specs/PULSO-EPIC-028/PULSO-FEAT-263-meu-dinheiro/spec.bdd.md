# Spec BDD — Meu dinheiro

**Cards:** PULSO-FEAT-263 · PULSO-TASK-327 a 330 · **Protótipo:** `telas/Orcamento.dc.html`, `telas/ValeTransporte.dc.html`, `telas/Relatorios.dc.html`, `telas/Insights.dc.html`

## Fora do escopo

- Renda extra, investimentos e qualquer bloco de módulo que ainda não existe
- Mudança de dados ou de rotas da API

## Feature: Orçamento

### Scenario 1: Ritmo do mês
Given limites no mês atual
When a pessoa abre o Orçamento
Then vê quanto ainda dá pra gastar, quanto por dia até o fim do mês e se está à frente do dia de hoje
And num mês encerrado ou futuro o ritmo não aparece

### Scenario 2: O que precisa de atenção
Given categorias que passaram do limite ou estão perto
When a tela abre
Then elas ficam em "Fica de olho", da que mais passou em reais para a que menos
And tocar numa categoria abre a janela de limites nela

### Scenario 3: Mês sem limite
Given um mês sem limites
When a pessoa toca em "Usar os do mês passado"
Then os limites são copiados
And se o mês anterior também não tinha, a tela explica sem tratar como erro

## Feature: Vale-Transporte

### Scenario 4: Quantas passagens restam
Given saldo e preço da passagem
When a tela abre
Then mostra só passagens inteiras
And com saldo negativo diz que passou da recarga e quanto

### Scenario 5: Anotar pela semana
Given a semana de segunda a domingo
When a pessoa toca num dia que já chegou
Then a janela de uso abre com aquele dia
And dia que ainda não chegou não é botão

### Scenario 6: Quem não recebe
Given uma pessoa que pode ou não receber vale
When abre a tela pela primeira vez
Then responde se recebe antes de qualquer busca

## Feature: Relatórios

### Scenario 7: Tudo numa tela
Given um período escolhido
When a tela abre
Then resultado, entradas, saídas, maiores gastos, carteiras, categoria e saldo aparecem sem abas
And o período fica no endereço da página

### Scenario 8: Gráfico sem mouse
Given um gráfico em foco
When a pessoa usa as setas
Then cada mês aparece escrito, com os valores
And valor negativo desce da linha do zero

### Scenario 9: Exportar
Given um relatório carregado
When a pessoa exporta em PDF, Excel ou CSV
Then os números são os mesmos da tela
And se o período escolhido falhou, exportar fica desligado

## Feature: Insights

### Scenario 10: Leitura do mês
Given um mês com movimento
When a tela abre
Then mostra quanto da renda foi, a previsão, a nota, as sugestões e o que saiu do costume
And diz se o texto veio da IA ou das regras

### Scenario 11: Aplicar sugestão
Given uma sugestão com ação
When a pessoa toca em "Aplicar sugestão"
Then vê o que será criado e só depois de confirmar algo é criado
And se a API recusar, a janela continua aberta com o motivo

### Scenario 12: Mês que já passou
Given um mês encerrado
When a pessoa abre
Then não há previsão e as sugestões são só leitura
