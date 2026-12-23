# Spec BDD — Frontend — página viagens e moedas

## Feature: Hub `/trips` com câmbio e lista de viagens

### Scenario 1: Carregar a página
Given um usuário autenticado
When acessa `/trips`
Then a página carrega em paralelo `GET /moedas/catalogo`, `GET /moedas/favoritas`, `GET /viagens`, metas `ATIVA` e grupos (falha em grupos vira lista vazia)
And exibe "Viagens e Moedas" e, se houver `atualizadoEm`, o status "Atualizado há X min · dd/mm/aaaa hh:mm" (RN-071)
- **Evidência:** `Codigo/Pulso/web/tests/unit/pages/tripsPage.test.jsx` › "TripsPage" › "renderiza sem quebrar" (⚠️ parcial: só verifica o título)

### Scenario 2: Conversor rápido
Given as cotações das favoritas carregadas
When o usuário digita um valor, escolhe as moedas ou clica em inverter
Then a conversão é calculada no navegador via BRL (`valor × bid(de) ÷ bid(para)`), com rótulo "1 USD = R$ x,xx"
And moedas sem cotação carregada são buscadas em `GET /moedas/cotacoes`; em falha aparece "Não foi possível carregar a cotação." (ou a mensagem da API)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 3: Gerenciar moedas favoritas
Given a seção "Moedas favoritas"
When o usuário clica na estrela de uma moeda, ou abre "Adicionar favorita", escolhe uma moeda e confirma
Then a remoção chama `DELETE /moedas/favoritas/:codigo` e a inclusão chama `POST /moedas/favoritas`, atualizando lista e timestamp; a inclusão mostra o toast "Moeda adicionada aos favoritos!"
And o seletor oculta moedas já favoritas; sem opções, exibe "Todas as moedas disponíveis já estão nos seus favoritos."; erro da API (ex.: limite de 8) aparece no modal e em toast
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4: Gráfico de histórico de câmbio
Given o card "Histórico de cotação" (padrão USD, 30 dias)
When o usuário troca a moeda (só estrangeiras) ou o período (7d, 30d, 90d)
Then chama `GET /moedas/historico` e exibe a linha e o resumo "Cotação atual", "Mínima (Nd)", "Máxima (Nd)" e "Variação (Nd)"
And em erro exibe "Histórico indisponível para esta moeda."
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 5: Lista de viagens
Given o usuário com ou sem viagens
When a lista é renderizada
Then sem viagens aparece o estado vazio "Nenhuma viagem planejada" com a ação "Nova Viagem"
And com viagens cada `TripCard` usa a `coverImageUrl` salva (ou resolve a imagem no navegador, com fallback), mostra pretensões, "Total: R$ …", meta ou "Sem meta vinculada", e "Ver detalhes" navega para `/trips/:id`
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/tripDestinationImages.test.js` › "tripDestinationImages" › "usa coverImageUrl salva na API", "repara thumb wikimedia com tamanho inválido" (⚠️ parcial: componentes sem teste)

### Scenario 6: Criar ou editar viagem
Given o modal "Nova Viagem" / "Editar Viagem"
When o usuário salva sem destino da lista, sem data, ou com "vincular meta" ligado e nenhuma meta
Then o modal bloqueia com "Selecione um destino da lista de sugestões ou uma viagem existente.", "Selecione a data prevista." ou "Selecione uma meta para vincular."
And com dados válidos chama `POST`/`PATCH /viagens` (e `criarViagemGrupo` se um grupo foi escolhido), mostra "Viagem criada!", "Viagem criada e vinculada ao grupo!" ou "Viagem atualizada!" e recarrega a página; erro da API aparece no modal (fallback "Não foi possível salvar a viagem.")
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 7: Criar meta inline e excluir viagem
Given o modal de viagem aberto ou um card de viagem
When o usuário cria uma meta pelo `GoalFormModal`, ou confirma "Excluir viagem?"
Then a meta é criada ("Meta criada!") e a lista de metas ativas é recarregada
And a exclusão chama `DELETE /viagens/:id`, mostra "Viagem excluída!" e recarrega; em erro mostra a mensagem da API ou "Erro ao excluir viagem"
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/confirmDeleteMessages.test.js` (texto de `deleteTripMessage`) (⚠️ parcial: fluxo sem teste)

### Scenario 8: Falha no carregamento
Given que alguma das chamadas obrigatórias (catálogo, viagens ou metas) falha
When a página carrega
Then nada é preenchido e aparece um toast com a mensagem da API ou "Erro ao carregar viagens"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 8b: Cotação indisponível não derruba a lista (PULSO-TASK-214 / BUG-19)
Given que `GET /moedas/favoritas` falha (ex.: `502` do provider de cotações)
When a página carrega
Then a lista de viagens, o catálogo e as metas são exibidos normalmente, sem toast de erro
And o cabeçalho mostra "Cotação indisponível no momento" e as favoritas ficam vazias
- **Evidência:** `Codigo/Pulso/web/tests/unit/pages/tripsPage.test.jsx` › "TripsPage" › "mantém a lista de viagens quando a cotação falha (PULSO-TASK-214 / BUG-19)"
