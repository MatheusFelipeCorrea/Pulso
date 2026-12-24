# Spec BDD — Catálogo de conquistas

> Testes em `Codigo/Pulso/api/tests/unit/services/gamification/{achievementsCatalog,achievementRules,achievementEvaluator,achievementSources,conquistasService}.test.js` e `Codigo/Pulso/web/tests/unit/components/gamificationBadges.test.jsx`.

## Feature: conquistas, avaliador e badges

### Scenario 1: Catálogo completo e compatível
Given o catálogo de conquistas
When ele é carregado
Then são 76 conquistas com códigos únicos, na distribuição por categoria do card
And os códigos do catálogo antigo continuam presentes
And raridade, categoria e critério são válidos e avaliáveis
- **Evidência:** `achievementsCatalog.test.js` › "tem 76 conquistas com códigos únicos", "quantidade por categoria bate com o card", "mantém os códigos do catálogo antigo…", "raridade, categoria e critério são válidos e avaliáveis", "ordem agrupa por categoria e é única"

### Scenario 2: XP segue a raridade
Given uma conquista Comum, Rara, Épica ou Lendária
When o XP é lido
Then vale 10, 25, 50 ou 75 e 100 ou 200, respectivamente
- **Evidência:** `achievementsCatalog.test.js` › "XP segue a raridade, com as exceções do card"

### Scenario 3: Cada critério só é reavaliado nos eventos dele
Given um evento (por exemplo, uma transação criada)
When o avaliador roda
Then só os critérios que escutam esse evento são avaliados, e todos declaram eventos válidos
- **Evidência:** `achievementEvaluator.test.js` › "cada critério só é reavaliado nos eventos dele"; `achievementSources.test.js` › "todo critério do catálogo declara eventos e consegue ser avaliado sem dados"

### Scenario 4: Contagens ignoram ajustes da importação e respeitam o fuso
Given transações de ajuste de saldo criadas pela importação e uma transação às 01h UTC de 1º/12
When as contagens e os meses são calculados
Then os ajustes não contam e a transação ainda pertence a novembro (São Paulo)
- **Evidência:** `achievementEvaluator.test.js` › "CONTAGEM ignora os ajustes de saldo da importação…", "meses vêm do fuso de São Paulo…"

### Scenario 5: Critérios de mês só valem com mês fechado
Given o mês atual em andamento
When as conquistas "mês positivo", "poupança de 10%" ou "mais leve" são avaliadas
Then só meses fechados contam (o atual não); empate não é positivo e transferência não entra na conta
- **Evidência:** `achievementRules.test.js` › "POSITIVO só em mês fechado…", "POSITIVO: empate não é positivo…", "POUPANCA_TAXA: 10% exatos atinge; 9,9% não", "MAIS_LEVE…", "SEM_FUROS…"

### Scenario 6: Sequências de meses e critérios especiais
Given 3 meses dentro do orçamento com um estouro no meio
When a sequência é avaliada
Then ela é quebrada; o mesmo vale para o mês sem aporte
And "Recomeço" exige perder um streak de 7 ou mais e voltar a 7; "Maratona" exige 7 dias seguidos de quiz
- **Evidência:** `achievementRules.test.js` › "ORCAMENTO_OK: 3 meses seguidos…", "APORTE: mês sem aporte no meio quebra", "RECOMECO…", "MARATONA…"; `achievementEvaluator.test.js` › "STREAK usa o recorde…"

### Scenario 7: Desbloqueio notifica, dá XP e não repete
Given um evento que cumpre duas conquistas
When o avaliador desbloqueia
Then cada uma gera XP e notificação; o que já foi desbloqueado não é reavaliado
And conquistas de elo são avaliadas por último; com o módulo desligado nada é avaliado
- **Evidência:** `conquistasService.test.js` › "desbloqueia e notifica cada conquista cumprida no evento", "não reavalia o que já foi desbloqueado", "conquistas de elo são avaliadas por último…", "módulo desligado não avalia nada"

### Scenario 8: Primeira ativação sincroniza o histórico em uma notificação
Given um usuário com histórico que nunca sincronizou
When o módulo é ligado ou o primeiro evento chega
Then as conquistas já cumpridas são desbloqueadas sem avisos individuais e 1 notificação de resumo é enviada
And com uma única conquista, a notificação diz qual; sem nada a desbloquear, não notifica
- **Evidência:** `conquistasService.test.js` › "antes da primeira sincronização o evento vira a sincronização…", "desbloqueia o histórico sem avisos individuais…", "uma conquista só…", "nada a desbloquear…", "garantirSincronizado não repete…"

### Scenario 9: Job diário em lotes e idempotente
Given usuários com o módulo ligado
When o job diário roda
Then sincroniza quem nunca sincronizou e reavalia os demais; no dia 1 inclui os critérios mensais
And rodar de novo não duplica nada e a falha de um usuário não para o lote
- **Evidência:** `conquistasService.test.js` › "em lotes: sincroniza quem nunca sincronizou…", "fora do dia 1 só os diários…", "falha de um usuário não para o lote"

### Scenario 10: Catálogo do usuário com progresso
Given um usuário com algumas conquistas
When ele consulta `GET /gamification/conquistas`
Then recebe todas com status, data de desbloqueio e progresso das bloqueadas; com o módulo desligado, `{ ativa: false }`
- **Evidência:** `conquistasService.test.js` › "catálogo com status, data e progresso das bloqueadas", "módulo desligado"

### Scenario 11: Badges refletem raridade, estado e progresso
Given uma conquista desbloqueada, nova ou bloqueada
When o badge é desenhado
Then usa as cores da raridade e da categoria, marca o brilho quando é nova e mostra cinza com cadeado e anel de progresso quando bloqueada
And o emblema do elo muda de forma (escudo, asas, coroa)
- **Evidência:** `gamificationBadges.test.jsx` › "desbloqueada: rótulo com nome, raridade e estado…", "nova: marca o brilho de desbloqueio", "bloqueada com progresso…", "a forma evolui: escudo, asas, coroa"
