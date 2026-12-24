# Spec BDD — Motor de gamificação

> Testes em `Codigo/Pulso/api/tests/unit/services/gamification/*.test.js`, `Codigo/Pulso/api/tests/unit/services/gamificationService.test.js` e `Codigo/Pulso/api/tests/integration/gamificationRoutes.test.js`.

## Feature: XP, elos, streak e módulo opcional

### Scenario 1: Elo pelo XP acumulado
Given a tabela de elos do épico (Bronze III = 0 … Lendário I = 23.500)
When o elo é calculado para um XP
Then cada degrau começa exatamente no seu limite e um XP abaixo ainda é o degrau anterior
And 3.150 XP = "Ouro III", próximo "Ouro II" em 3.500, progresso 56,25%
And acima de 23.500 não há próximo degrau e o progresso é 100
- **Evidência:** `eloService.test.js` › "tem 18 degraus…", "%s começa em %i XP…" (18 casos), "devolve início, próximo degrau e progresso do contrato", "no topo não há próximo degrau…", "XP inválido ou negativo conta como zero"

### Scenario 2: XP gravado no histórico e somado no total
Given o módulo ligado
When o usuário ganha XP por uma ação
Then um `EventoXp` é criado com o dia de São Paulo e o total sobe na mesma transação
- **Evidência:** `xpService.test.js` › "grava o evento no dia de São Paulo e soma no total na mesma transação"

### Scenario 3: O mesmo evento conta uma vez só
Given um XP já concedido para a transação "tx-1"
When o mesmo evento chega de novo
Then nada é somado (violação de unicidade vira no-op) e outros erros do banco sobem
- **Evidência:** `xpService.test.js` › "o mesmo evento duas vezes conta uma vez só (P2002 vira no-op)", "outros erros do banco sobem"

### Scenario 4: Limite de 3 transações com XP por dia
Given 3 transações com XP hoje
When a 4ª transação é criada
Then ela não dá XP; o limite não vale para outras origens
- **Evidência:** `xpService.test.js` › "a 4ª transação do dia não dá XP", "o limite diário vale só para transações"

### Scenario 5: Subir de elo avisa o usuário
Given 2.600 XP
When ganha 100 XP
Then recebe a notificação "Você subiu para Ouro III!" apontando para `/achievements`
- **Evidência:** `xpService.test.js` › "ao mudar de elo avisa o usuário", "sem mudar de elo não notifica"

### Scenario 6: Transação criada move a gamificação
Given o módulo ligado
When o usuário cria uma transação
Then o dia conta no streak, ganha +5 XP referenciando a transação e as conquistas são avaliadas
And uma falha na gamificação só é registrada no log, sem derrubar a criação
- **Evidência:** `eventosService.test.js` › "transação criada: streak, +5 XP pela transação e conquistas", "falha na gamificação não derruba a criação da transação"; `transactionService.test.js` › "cria transação, vincula tags e dispara a gamificação"

### Scenario 7: Meta concluída dá +100 XP uma vez
Given uma meta que atinge o alvo (por aporte ou concluída manualmente)
When ela vira `CONCLUIDA`
Then o usuário ganha +100 XP referenciando a meta (reabrir e concluir de novo não repete)
- **Evidência:** `eventosService.test.js` › "meta concluída dá +100 XP referenciando a meta (uma vez por meta)"; `metaService.test.js` › "conclui meta quando aporte atinge valor alvo", "aporte que não conclui a meta não dá XP de meta", "conclui manualmente quando o valor alvo já foi atingido"

### Scenario 8: Conquista dá XP pelo histórico
Given uma conquista ainda não desbloqueada
When ela é desbloqueada
Then o XP entra pelo histórico idempotente (sem `increment` direto) e a notificação abre `/achievements`
And uma conquista já desbloqueada não repete
- **Evidência:** `gamificationService.test.js` › "desbloquear conquista grava, dá o XP pelo histórico idempotente e notifica", "conquista já desbloqueada não repete"

### Scenario 9: Streak no fuso de São Paulo
Given o último dia ativo foi ontem (23/12)
When o usuário cria uma transação às 22h de Brasília de 24/12 (01h UTC de 25/12)
Then o dia 24/12 conta e o streak vai de 4 para 5
And uma segunda atividade no mesmo dia não incrementa, nem quando chega ao mesmo tempo
- **Evidência:** `streakService.test.js` › "transação às 22h de Brasília conta para o dia certo…", "segunda atividade no mesmo dia não incrementa", "atividade simultânea que perdeu a corrida não incrementa de novo"

### Scenario 10: Quiz também mantém o streak
Given nenhum lançamento no dia
When o usuário conclui o quiz
Then o dia conta como ativo
- **Evidência:** `streakService.test.js` › "quiz concluído também mantém o streak"

### Scenario 11: Streak quebrado e leitura do streak
Given o último dia ativo foi há 4 dias
When o usuário abre a tela ou registra uma atividade
Then o streak aparece como 0 (sem gravar) e recomeça em 1 na próxima atividade, mantendo o recorde
And ativo até ontem aparece "em risco"
- **Evidência:** `streakService.test.js` › "streak quebrado recomeça em 1…", "ativo até ontem fica em risco", "sem atividade ontem nem hoje aparece como 0, mantendo o recorde", "vira o ano corretamente"

### Scenario 12: Módulo desligado
Given o usuário desligou a gamificação
When cria transações, conclui metas ou desbloquearia conquistas
Then nada de XP, streak, conquista ou notificação de gamificação; a transação é criada normalmente
And o resumo responde `{ ativa: false }` e o histórico vem vazio
- **Evidência:** `xpService.test.js` › "módulo desligado não recebe XP"; `streakService.test.js` › "módulo desligado não mexe no streak"; `eventosService.test.js` › "módulo desligado: transação não gera XP…"; `gamificationService.test.js` › "módulo desligado não desbloqueia nem notifica"; `resumoService.test.js` › "módulo desligado responde só { ativa: false }", "módulo desligado devolve lista vazia"

### Scenario 13: Religar o módulo
Given o módulo desligado com 3.000 XP e conquistas
When o usuário religa
Then só o streak recomeça do zero; XP, elo, conquistas e histórico ficam intactos
- **Evidência:** `moduloService.test.js` › "desligar só grava a preferência (nada é zerado)", "religar recomeça só o streak…", "ligar quem já está ligado não mexe no streak"

### Scenario 14: Resumo da gamificação
Given um usuário com 3.150 XP, streak 12 ativo hoje e 21 de 76 conquistas
When chama `GET /api/gamification/resumo`
Then recebe streak, elo, contagem e as 5 conquistas mais recentes no formato do contrato
- **Evidência:** `resumoService.test.js` › "junta streak, elo e conquistas no formato do contrato", "usuário sem sequência começa em Bronze III com streak 0"; `gamificationRoutes.test.js` › "resumo usa o usuário do token"

### Scenario 15: Histórico de XP
Given eventos de XP nos últimos dias
When chama `GET /api/gamification/historico?dias=7`
Then recebe os eventos dos últimos 7 dias (hoje incluso), mais recentes primeiro, e o total
And `dias` fora de 1–30 ou não inteiro responde 400
- **Evidência:** `resumoService.test.js` › "busca os últimos N dias (hoje incluso) e soma o XP"; `gamificationRoutes.test.js` › "histórico usa 7 dias por padrão e aceita até 30", "histórico com dias=%s responde 400"

### Scenario 16: Preferência do módulo pela API
Given um usuário autenticado
When lê ou grava `{ ativa }` em `/api/gamification/preferencias`
Then a preferência é lida e gravada; corpo inválido responde 400; sem token responde 401 em todas as rotas
- **Evidência:** `gamificationRoutes.test.js` › "lê e grava a preferência do módulo", "PATCH com corpo inválido (%j) responde 400", "%s %s sem token responde 401"; `resumoService.test.js` › "preferências leem e gravam pelo moduloService"
