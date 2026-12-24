# Spec BDD — Tela de gamificação

> Testes em `Codigo/Pulso/web/tests/unit/pages/achievementsPage.test.jsx`, `Codigo/Pulso/web/tests/unit/components/gamificationScreenParts.test.jsx`, `Codigo/Pulso/web/tests/unit/utils/gamificationView.test.js`, `Codigo/Pulso/api/tests/unit/services/gamification/{resumoService,tipService,quizService}.test.js`.

## Feature: tela /achievements

### Scenario 1: Todos os blocos com os dados da API
Given um usuário com o módulo ligado
When ele abre `/achievements`
Then vê a sequência (5 dias, maior 9), o elo "Bronze II" com "Faltam 80 XP para Bronze I", o desafio do mês, a dica, o quiz "7 perguntas · até +70 XP" e o histórico de XP com o total da semana
And o interruptor "Gamificação ativa" está ligado
- **Evidência:** `achievementsPage.test.jsx` › "mostra todos os blocos com os dados da API"

### Scenario 2: Sequência em três estados
Given o streak ativo, em risco ou zerado
When o bloco é desenhado
Then ativo mostra os dias e o recorde; em risco avisa que falta atividade hoje; zerado convida a começar
- **Evidência:** `gamificationScreenParts.test.jsx` › StreakCounter "ativo…", "em risco…", "zerado…"

### Scenario 3: Nível e desafio
Given o elo e o desafio do mês
When os blocos são desenhados
Then o elo mostra quanto falta para o próximo (ou "Elo máximo")
And o elo aparece em destaque com a jornada de elos; se subiu desde a última visita abre a animação de promoção (Esc ou "Continuar" fecha; clicar no brasão revê)
And o desafio mostra progresso, XP, dificuldade e dias restantes; concluído mostra a recompensa; limite estourado avisa "Passou do limite deste mês"; sem desafio mostra o vazio
- **Evidência:** `gamificationScreenParts.test.jsx` › FinancialLevel (5) e MonthlyChallenge (4)

### Scenario 4: Vitrine em loop, acessível e rolável
Given conquistas desbloqueadas e bloqueadas
When a vitrine é exibida
Then há uma faixa de desbloqueadas e outra de próximas; as cópias do loop ficam `aria-hidden` e fora do Tab
And não há botão de pausa: rolar a faixa na horizontal (roda, trackpad, toque, arrastar, barra ou teclado) para o loop e passa o controle ao usuário, que volta a rodar após alguns segundos parado
And sem desbloqueadas mostra o aviso e só a faixa das próximas; sem catálogo mostra o vazio
- **Evidência:** `achievementsPage.test.jsx` › "a vitrine tem duas faixas…", "não tem botão de pausa; rolar a faixa…"; `gamificationScreenParts.test.jsx` › AchievementsList (2)

### Scenario 5: Painel "Ver todas"
Given o catálogo carregado
When o usuário abre "Ver todas"
Then vê o total desbloqueado, o catálogo agrupado por categoria com contador ("Metas 1/2") e pode filtrar por categoria, status e raridade
And a busca ignora acentos, mostra "Nenhuma conquista encontrada…" quando nada bate e "Limpar filtros" restaura a lista
And clicar numa conquista abre o detalhe (XP e situação) e "Voltar à lista" retorna
- **Evidência:** `achievementsPage.test.jsx` › '"Ver todas" abre o painel, filtra por categoria…', "a busca do painel ignora acentos…"; `gamificationView.test.js` › "filtra por status, categoria, raridade e busca sem acento", "agrupa por categoria…"

### Scenario 6: Mini badge abre o detalhe direto
Given o resumo de conquistas
When o usuário clica num mini badge
Then o painel abre direto no detalhe daquela conquista
- **Evidência:** `achievementsPage.test.jsx` › "clicar em um mini badge do resumo abre direto o detalhe da conquista"

### Scenario 7: Quiz do dia em 3 estados
Given o quiz pendente, em andamento ou concluído
When o card é desenhado
Then mostra "7 perguntas · até +70 XP", "Continuar · 3 de 7" ou "5 de 7 acertos · +45 XP ganhos" com o botão correspondente
And abrir o quiz e fechar recarrega a tela em silêncio e mostra o novo estado
- **Evidência:** `gamificationScreenParts.test.jsx` › DailyQuizCard (4); `achievementsPage.test.jsx` › "o quiz do dia abre o modal e a tela recarrega em silêncio ao fechar"

### Scenario 8: Dica do dia e histórico de XP
Given a dica e os eventos de XP da semana
When os blocos são desenhados
Then a dica mostra tema e texto (ou "Volte amanhã…"); o histórico mostra descrição, data/hora de Brasília e "+N XP", ícone padrão para origem desconhecida, e "Nenhum XP esta semana — que tal o quiz?" quando vazio
- **Evidência:** `gamificationScreenParts.test.jsx` › DailyTip (2), XpHistory (2); `achievementsPage.test.jsx` › "sem XP na semana, mostra a sugestão do quiz"

### Scenario 9: Desligar pede confirmação
Given o módulo ligado
When o usuário desliga o interruptor
Then aparece "Seu progresso fica guardado; o streak recomeça quando você voltar." e nada é salvo até confirmar
And ao confirmar, a API recebe `ativa: false` e a tela mostra o convite "A gamificação está desligada"
And "Manter ativa" cancela sem chamar a API
- **Evidência:** `achievementsPage.test.jsx` › "desligar pede confirmação e leva ao convite para reativar", '"Manter ativa" cancela sem chamar a API'

### Scenario 10: Módulo desligado convida a ativar
Given o módulo desligado
When o usuário abre a tela
Then vê o convite e "Ativar gamificação" religa e recarrega os blocos
And uma falha ao alternar mostra a mensagem da API e mantém o estado anterior
- **Evidência:** `achievementsPage.test.jsx` › "com o módulo desligado mostra o convite…", "mostra o erro ao alterar o módulo e mantém o estado anterior"; `gamificationScreenParts.test.jsx` › GamificationToggle (2)

### Scenario 11: Cada bloco falha sozinho
Given que o histórico de XP falha
When a tela carrega
Then só o histórico mostra o erro com "Tentar novamente", os outros blocos aparecem normalmente e tentar de novo recarrega só ele
And se o resumo falha, os blocos que dependem dele mostram o erro e se recuperam ao tentar de novo
- **Evidência:** `achievementsPage.test.jsx` › "um bloco que falha mostra "Tentar novamente"…", "falha do resumo mostra o erro nos blocos que dependem dele…"; `gamificationScreenParts.test.jsx` › StreakCounter "carregando e com erro"

### Scenario 12: Resumo no backend com blocos isolados
Given o resumo da API
When desafio, quiz do dia ou dica falham
Then o resumo responde mesmo assim, com `null` no bloco que falhou (e o erro no log), e o quiz do dia aparece sem ser criado
- **Evidência:** `resumoService.test.js` (9 casos, incl. isolamento de falhas); `quizService.test.js` › "situacaoDeHoje"; `tipService.test.js`

### Scenario 13: Utilitários de exibição
Given dados do catálogo e do desafio
When os formatadores são usados
Then percentuais, ordenação (recentes e próximas), miniaturas, datas em Brasília, textos de progresso por unidade e situação do desafio saem corretos
- **Evidência:** `gamificationView.test.js` (10 casos)
