# Spec BDD — Frontend — página de metas

## Feature: Página `/goals` com lista, resumo lateral e modais

### Scenario 1: Abrir a página de metas
Given um usuário autenticado
When acessa `/goals`
Then a página exibe o título "Metas Financeiras" e o botão "Nova Meta"
And carrega em paralelo `GET /metas/resumo` (sidebar: totais, "Sugestão de economia", donut de categorias, "Atividade recente") e `GET /metas` com `pagina: 1, limite: 10`, cancelando requisições pendentes com `AbortController`
- **Evidência:** `Codigo/Pulso/web/tests/unit/pages/goalsPage.test.jsx` › "GoalsPage" › "renderiza sem quebrar" (⚠️ parcial: só verifica o título)

### Scenario 2: Abas, busca e paginação
Given a página carregada
When o usuário troca de aba (Ativas → `status=ATIVA`, Pausadas → `PAUSADA`, Concluídas → `CONCLUIDA`), digita no campo "Buscar por nome da meta..." e clica em "Filtrar"
Then a lista é recarregada com o filtro e a página volta para 1
And sem resultados aparece o estado vazio da aba (ex.: "Nenhuma meta ativa") com a ação "Criar meta"; com mais de uma página aparece o componente de paginação
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 2b: Filtro por prazo
Given a página carregada
When o usuário escolhe um intervalo no campo de prazo ("Data início → Data fim") e clica em "Filtrar"
Then a lista é recarregada com `prazoInicio` e `prazoFim` (`YYYY-MM-DD`) e a página volta para 1
And "Limpar" no seletor remove o intervalo
- **Evidência:** `Codigo/Pulso/web/tests/unit/pages/goalsPage.test.jsx` › "exibe o campo de filtro por prazo (PRD-12)" (PULSO-TASK-201) (⚠️ parcial: só a presença do campo)

### Scenario 3: Criar meta com atalho de reserva de emergência (RF-142)
Given o modal "Nova Meta" aberto
When o usuário clica em "Criar Reserva de Emergência"
Then o web chama `GET /metas/sugestao-reserva-emergencia` e preenche nome "Reserva de Emergência" (se vazio), valor-alvo sugerido, tipo `LONGO_PRAZO`, prazo +12 meses (se vazio) e descrição padrão
And exibe "Sugestão: {meses} meses de gasto médio ({média}/mês)."; em erro exibe a mensagem da API ou "Não foi possível calcular a sugestão."
- **Evidência:** `Codigo/Pulso/web/tests/unit/services/metaService.test.js` › "services/metaService" › "busca sugestão de reserva de emergência sem parâmetros", "inclui meses customizado na query" (⚠️ parcial: só a chamada HTTP; o modal não tem teste)

### Scenario 4: Validação e prévia do formulário de meta
Given o modal de meta aberto
When o usuário envia sem nome, sem valor-alvo positivo ou sem prazo
Then o modal exibe "Informe o nome da meta.", "Informe um valor alvo maior que zero." ou "Selecione o prazo da meta."
And ao escolher o prazo (só datas a partir de hoje) o tipo é inferido e a prévia mostra "Se guardar {valor}/mês, atinge em {N} meses" e "Ou cerca de {valor}/semana" (RF-029); sucesso gera o toast "Meta criada!" ou "Meta atualizada!"
And na edição o `prazo` só é enviado quando foi alterado, então uma meta vencida salva nome, valor ou descrição sem exigir novo prazo
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/goalFormModal.test.jsx` › "edita meta vencida sem enviar o prazo quando ele não muda", "converte o mensal em semanal (12/52)" (PULSO-TASK-201) (⚠️ parcial: mensagens de validação sem teste)

### Scenario 4b: Meta concluída — corrigir aportes
Given uma meta CONCLUIDA na lista
When o usuário clica em "Ver aportes da meta {nome}" no card
Then abre o modal "Meta concluída" com os campos bloqueados, sem "Salvar alterações", e o "Histórico de aportes" com o aviso de reabertura
And ao remover um aporte que volta a deixar valor restante, a meta é reaberta (ATIVA), o toast é "Aporte removido. Meta reaberta." e o formulário passa a ser editável
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/goalFormModal.test.jsx` › "meta concluída abre só com o histórico de aportes (sem salvar) e avisa a reabertura", "mostra botão para abrir o histórico de aportes" (PULSO-TASK-201)

### Scenario 5: Card de meta por status
Given metas com status diferentes
When a lista é renderizada
Then cada card mostra nome, badges de tipo e status, "{atual} de {alvo}", percentual e barra de progresso
And o prazo aparece como "Vence em dd/MM/yyyy (N meses)", "Venceu em dd/MM/yyyy" (meta vencida) ou "Concluída em dd/MM/yyyy"
And ATIVA mostra "Aporte" e "Pausar"; PAUSADA mostra "Retomar"; ambas têm editar/excluir; CONCLUIDA mostra o selo "CONCLUÍDA" e o botão "Ver aportes" (Scenario 4b)
And o insight da meta ativa mostra o valor mensal e o equivalente semanal ("Guarde {mensal}/mês (≈ {semanal}/semana) para atingir no prazo.")
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/goalCard.test.jsx` › "GoalCard" › "renderiza meta ativa" (⚠️ parcial: só o nome); `Codigo/Pulso/web/tests/unit/utils/goalIconRules.test.js` › "getGoalIcon" (ícone por nome)

### Scenario 6: Registrar aporte
Given uma meta ATIVA e o modal "Novo Aporte" aberto
When o usuário informa um valor maior que o restante
Then aparece o alerta "O valor do aporte não pode ultrapassar {restante}" e o botão "Registrar Aporte" fica desabilitado
And com valor válido e data até hoje, o toast é "Aporte registrado e meta concluída!" (se concluiu) ou "Aporte registrado com sucesso!", e lista e resumo são recarregados
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 7: Excluir meta e remover aporte
Given uma meta selecionada
When o usuário confirma "Excluir meta?" ("A meta "{nome}" e todos os aportes serão excluídos.")
Then o toast "Meta excluída!" aparece e os dados são recarregados
And no modal de edição, remover um aporte do "Histórico de aportes" mostra "Aporte removido. Meta reaberta." quando a meta estava CONCLUIDA e voltou a ATIVA, ou "Aporte removido." nos demais casos
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 8: Erros da API
Given uma falha em qualquer chamada da página
When a API responde com erro
Then um toast exibe `response.data.message` ou o fallback correspondente ("Erro ao carregar resumo", "Erro ao carregar metas", "Erro ao salvar meta", "Erro ao registrar aporte", "Erro ao remover aporte", "Erro ao excluir meta", "Erro ao pausar meta", "Erro ao retomar meta")
- **Evidência:** ⚠️ Lacuna: sem teste automatizado
