# Spec BDD — Quiz diário

> Testes em `Codigo/Pulso/api/tests/unit/seeds/quizContent.test.js`, `Codigo/Pulso/api/tests/unit/services/gamification/{quizService,tipService}.test.js` e `Codigo/Pulso/web/tests/unit/components/dailyQuizModal.test.jsx`.

## Feature: quiz diário personalizado

### Scenario 1: Banco curado completo e seguro
Given o banco de conteúdo do quiz
When ele é validado
Then há 180 perguntas (10 por tema, nos 12 temas) com códigos únicos, 96 dicas válidas e 25 modelos
And cada nível de dificuldade tem perguntas suficientes e nenhuma resposta certa promete rentabilidade nem recomenda produto
- **Evidência:** `quizContent.test.js` › "tem ao menos 180 perguntas, 10 por tema, nos 12 temas", "códigos únicos", "%s é válida", "cada nível de dificuldade…", "sem promessa de rentabilidade…", "ao menos 90 dicas válidas…", "tem ao menos 25 modelos…"

### Scenario 2: Modelos usam os dados do próprio usuário
Given um modelo "corte de 20% na maior categoria"
When ele é renderizado com os dados do usuário
Then não sobra variável no texto e a resposta certa está entre 4 alternativas plausíveis e distintas
And sem os dados necessários o modelo fica de fora
- **Evidência:** `quizContent.test.js` › "%s renderiza sem variável sobrando…", "sem os dados necessários o modelo fica de fora", "exemplo do card: corte de 20%…", "gerarAlternativas…"

### Scenario 3: Sorteio de 7 perguntas, estável e personalizado
Given um usuário e um dia
When o quiz é sorteado
Then saem 7 perguntas, com até 2 modelos do usuário e o resto do banco
And o mesmo usuário no mesmo dia recebe o mesmo quiz; outro usuário ou outro dia recebe outro
And perfis diferentes geram quizzes diferentes, com as tags do perfil priorizadas e no máximo 2 gerais
- **Evidência:** `quizService.test.js` › "7 perguntas: até 2 modelos…", "mesmo usuário e dia = mesmo quiz…", "perfis diferentes geram quizzes diferentes", "prioriza as tags do perfil…"

### Scenario 4: Sem repetição e dificuldade pelo elo
Given perguntas respondidas nos últimos 30 dias e modelos usados nos últimos 7
When o quiz é sorteado
Then nenhuma delas volta, e Bronze só recebe perguntas de nível 1
And a alternativa certa acompanha a resposta depois do embaralhamento
- **Evidência:** `quizService.test.js` › "não repete pergunta dos últimos 30 dias nem modelo dos últimos 7", "dificuldade pelo elo: Bronze só recebe nível 1", "a alternativa certa segue a resposta…"

### Scenario 5: IA registrada e desligada
Given o provedor de IA do quiz
When o quiz é sorteado
Then o provedor existe no registro mas está desativado (decisão da Fase 4)
- **Evidência:** `quizService.test.js` › "o provedor de IA está registrado e desligado"

### Scenario 6: Abrir, retomar e abrir em duas abas
Given o módulo ligado
When o usuário abre o quiz pela primeira vez no dia
Then o quiz é criado sem expor a resposta certa
And retomar no meio mantém as respostas; concluído devolve o resultado; duas abas simultâneas leem o mesmo quiz
And na virada do dia outro quiz é criado
- **Evidência:** `quizService.test.js` › "primeira chamada do dia cria o quiz…", "retomar no meio mantém as respostas dadas", "quiz concluído devolve o resultado do dia", "duas abas abrindo ao mesmo tempo…", "virada de dia…"

### Scenario 7: Módulo desligado e quiz inexistente
Given o módulo desligado
When o usuário abre ou responde o quiz
Then recebe 403 com mensagem amigável; sem quiz aberto hoje, a resposta é 404
- **Evidência:** `quizService.test.js` › "módulo desligado: 403 com mensagem amigável", "módulo desligado: 403", "sem quiz aberto hoje: 404"

### Scenario 8: Responder dá XP só no acerto
Given uma pergunta pendente
When o usuário acerta
Then ganha +5 XP e vê a certa e a explicação; erro e pulo não dão XP
And responder de novo a mesma pergunta (inclusive ao mesmo tempo) devolve 409
- **Evidência:** `quizService.test.js` › "acerto: +5 XP…", "erro e pulo não dão XP", "resposta repetida: 409", "duas respostas simultâneas…: a segunda recebe 409"

### Scenario 9: Concluir paga o bônus e conta o dia
Given 6 perguntas respondidas
When a 7ª é respondida
Then ganha +20 XP, o dia vira ativo no streak, as conquistas são avaliadas e o resultado traz o elo
And com 7 de 7 há +15 de bônus perfeito; uma corrida não paga o bônus de novo
- **Evidência:** `quizService.test.js` › "7ª resposta conclui: +20 XP, dia ativo, conquistas e resultado com elo", "7 de 7: bônus de quiz perfeito", "conclusão já registrada (corrida)…"; `streakService.test.js` › "quiz concluído também mantém o streak"

### Scenario 10: Situação do quiz sem criá-lo
Given um usuário que ainda não abriu o quiz hoje
When a tela de gamificação consulta o estado
Then ele aparece pendente e nada é criado; em andamento conta só as respondidas; concluído soma +20 (e +15 se gabaritou)
- **Evidência:** `quizService.test.js` › "sem quiz criado: pendente, sem criar nada", "em andamento: conta só as perguntas respondidas", "concluído: soma +20 de conclusão…"

### Scenario 11: Dica do dia
Given as dicas gerais e as do perfil do usuário
When a dica do dia é pedida
Then só dicas gerais ou do perfil são sorteadas, sem repetir em 30 dias, estável para o mesmo usuário e dia
And a segunda chamada do dia sai da memória; perfil sem dicas compatíveis usa o banco inteiro; banco vazio devolve `null`
- **Evidência:** `tipService.test.js` › "devolve a dica com tema legível…", "só sorteia dicas gerais ou do perfil…", "não repete dica em 30 dias seguidos…", "guarda a dica do dia em memória…", "perfil sem dicas compatíveis…"

### Scenario 12: Modal do quiz — fluxo e acessibilidade
Given o modal aberto
When o usuário responde as perguntas
Then vê as 4 alternativas como `radiogroup`, "Correto!" ou "Quase!" com explicação, o progresso por segmentos e o resumo final (acertos, XP e subida de elo)
And 1–4 ou A–D escolhem, Enter confirma e avança, Esc fecha, o foco fica preso e acerto/erro são anunciados em `aria-live`
And falha de rede ao responder mantém a escolha e oferece "Tentar novamente"; 409 recarrega o quiz; 403 mostra o aviso da API
- **Evidência:** `dailyQuizModal.test.jsx` › "estado 1…", "acertar…", "errar…", "pular…", "estado 3…", "erro de rede ao responder…", "409 (já respondida em outra aba)…", "módulo desligado (403)…", "1–4 e A–D escolhem…", "Tab fica preso dentro do modal", "anuncia acerto e erro…"
