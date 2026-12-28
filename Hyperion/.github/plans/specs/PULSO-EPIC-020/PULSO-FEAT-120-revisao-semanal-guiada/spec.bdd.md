# language: pt
Funcionalidade: Revisão semanal guiada (RF-144)

  Cenário: Aviso de segunda-feira
    Dado que tive movimento na semana anterior
    Quando chega segunda-feira
    Então recebo "Sua revisão semanal já está pronta!" com o resumo, e o link abre /weekly-review
    E recebo no máximo um aviso por semana

  Cenário: Revisar
    Quando abro a revisão
    Então vejo a última semana fechada (segunda a domingo), totais, comparação e categorias que mais pesaram
    E posso confirmar cada lançamento, ajustar ou excluir

  Cenário: Concluir
    Quando clico em "Confirmar tudo e concluir"
    Então todos os lançamentos da semana ficam confirmados e a revisão é marcada como concluída

  Cenário: Semana vazia
    Então vejo um estado vazio com atalho para Transações

  Cenário: Tela aberta na virada da semana
    Quando confirmo uma semana que já não é a atual
    Então sou avisado para atualizar a página
