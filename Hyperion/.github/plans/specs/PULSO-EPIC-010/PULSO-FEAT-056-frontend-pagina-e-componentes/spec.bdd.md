# Spec BDD — Frontend — página e componentes

## Feature: Tela de Planejamento de Compra (`/purchase-planning`)

### Scenario 1: Exibir itens desejados com simulações
Given um usuário logado com itens desejados e sobra mensal de R$ 500
When ele abre `/purchase-planning`
Then cada item aparece em um card com nome capitalizado, tag de prioridade, valor e "Sobra atual: R$ 500,00/mês"
And o card mostra "Compra à vista em ~N meses", ou "Sem sobra mensal" quando `mesesParaComprar` é nulo
And a simulação lista "12x de R$ … → compromete X% da renda" com ícone verde/amarelo/vermelho conforme o nível
And se houver meta vinculada, mostra "Meta vinculada: {nome}" com barra de progresso e percentual
- **Evidência:** ⚠️ Lacuna: sem teste de componente

### Scenario 2: Lista vazia e histórico vazio
Given um usuário sem itens desejados nem comprados
When a página carrega
Then aparece o estado vazio "Nenhum item na lista" com a ação "Adicionar item"
And a seção "Comprados recentemente" mostra "Nenhuma compra registrada ainda. Marque um item como "Comprei!" para vê-lo aqui."
- **Evidência:** ⚠️ Lacuna: sem teste de componente

### Scenario 3: Alerta global de comprometimento (RN-091)
Given o resumo do painel com `totalImpactoRenda` acima de 30%
When a página renderiza
Then aparece o alerta "Suas parcelas atuais comprometem X% da sua renda." com o anel de percentual do comprometimento total
And com `totalImpactoRenda` de até 30% (ex.: 20%, 25% ou exatamente 30%) o alerta não aparece
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/purchasePlanningUtils.test.js` › "purchasePlanningUtils" › "mostra o alerta de impacto apenas acima de 30% do comprometimento total (RN-091)"

### Scenario 4: Criar e editar item pelo formulário (com seleção de categoria)
Given o modal "Novo item desejado" aberto
When o usuário informa nome, valor, parcelas e, opcionalmente, categoria, imagem e meta, e clica "Adicionar item"
Then o gauge mostra em tempo real "Nx de R$ … — Compromete X% da sua renda mensal" com legenda Até 20% / 21% a 30% / Acima de 30%
And o client chama `POST /planejamento-compra` enviando `categoria` quando selecionada (ou deixando a API inferir pelo nome quando mantida em "Automática (pelo nome)") e, se houver arquivo, `POST /planejamento-compra/:id/imagem`
And aparece o toast "Item adicionado à lista!" e o painel é recarregado
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/purchasePlanningUtils.test.js` › "calcula parcela e percentual de comprometimento"; `Codigo/Pulso/web/tests/unit/pages/purchasePlanningPage.test.jsx` › "permite selecionar a categoria do item no formulário e envia categoria no payload (PULSO-TASK-208)"

### Scenario 5: Validações do formulário
Given o modal do item aberto
When o usuário envia sem nome, com valor 0, ou com "Vincular a uma meta" ativo sem escolher meta/prazo
Then o modal exibe "Informe o nome do item.", "Informe um valor estimado maior que zero.", "Selecione uma meta ou desative o vínculo." ou "Informe o prazo da nova meta."
And em erro da API exibe a mensagem do backend (ou "Não foi possível salvar o item.") e um toast de erro
- **Evidência:** ⚠️ Lacuna: sem teste de componente

### Scenario 6: Vincular e desvincular meta no item
Given um item desejado sem meta
When o usuário clica "Vincular meta", escolhe uma meta ativa (ou "Criar nova meta" com prazo) e confirma
Then o client chama `POST /planejamento-compra/:id/vincular-meta` com `metaId`/`criarMeta` e `ajustarMetaValor` (ligado por padrão)
And aparece o toast "Meta vinculada!"
And quando o item possui meta vinculada, o card exibe o botão "Desvincular meta", que chama `DELETE /planejamento-compra/:id/vincular-meta` e mostra o toast "Meta desvinculada!"
And sem meta escolhida o modal mostra "Selecione uma meta para vincular."
- **Evidência:** `Codigo/Pulso/web/tests/unit/pages/purchasePlanningPage.test.jsx` › "exibe botão Desvincular meta quando o item possui meta vinculada e chama desvincularMeta (PULSO-TASK-208)"

### Scenario 7: "Comprei!" e histórico
Given um item desejado
When o usuário clica "Comprei!" e confirma no modal "Registrar compra?"
Then o client chama `POST /planejamento-compra/:id/comprar`
And aparece o toast "Compra registrada! Transação criada automaticamente."
And o item sai da lista e entra em "Comprados recentemente"; o ícone "Ver histórico" abre a linha do tempo (adicionado, comprado com dias na lista, despesa registrada)
- **Evidência:** ⚠️ Lacuna: sem teste de componente

### Scenario 8: Excluir item e falha ao carregar
Given um item desejado
When o usuário clica no ícone de excluir e confirma "Excluir item?"
Then o client chama `DELETE /planejamento-compra/:id` e aparece o toast "Item excluído!"
And se o carregamento do painel falhar, aparece toast com a mensagem do backend ou "Erro ao carregar planejamento"
- **Evidência:** ⚠️ Lacuna: sem teste de componente
