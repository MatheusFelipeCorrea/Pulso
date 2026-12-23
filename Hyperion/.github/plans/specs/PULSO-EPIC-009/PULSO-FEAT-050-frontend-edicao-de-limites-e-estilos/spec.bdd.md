# Spec BDD — Frontend — edição de limites e estilos

## Feature: Modal de edição em lote dos limites do mês

### Scenario 1: Editar valores e rollover e salvar
Given o modal aberto com os limites atuais do mês
When o usuário altera um valor no `InputMoney`, liga o toggle de rollover e clica "Salvar Limites"
Then o web envia `POST /orcamentos` com `{ mesReferencia: "YYYY-MM-01", limites: [{ categoriaId, limiteValor: Number, rolloverAtivo: Boolean }] }`
And mostra o toast "Limites de orçamento salvos com sucesso!", fecha o modal e recarrega o status
- **Evidência:** `Codigo/Pulso/web/tests/unit/services/budgetService.test.js` › "services/budgetService" › "salva, copia e remove orcamento" (payload do contrato desde PULSO-TASK-228) (⚠️ Lacuna: toggle de rollover e toast do `BudgetEditModal` sem teste)

### Scenario 2: Modal pré-carregado com dados do mês
Given o mês tem categorias com limite, uma delas com `valorRollover > 0`
When o usuário clica "Editar limites" (ou "Definir limite" de uma categoria sem orçamento)
Then cada linha mostra o limite base (sem a sobra herdada) e o estado do toggle de rollover
And a linha com rollover mostra "+ R$ X do mês anterior = R$ total no mês"
And, se veio de "Definir limite", a categoria já fica selecionada em "Adicionar limite para..."
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 3: Adicionar categoria
Given há categorias de despesa sem limite (ou removidas nesta edição)
When o usuário escolhe uma em "Adicionar limite para..." e clica "Adicionar"
Then a categoria entra na lista com limite R$ 0 e rollover desligado
And sai das opções do select (sem duplicar)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4: Remover categoria ou esvaziar o mês
Given o modal com categorias listadas
When o usuário remove uma categoria (ou todas) e salva
Then a categoria removida não vai no payload e a API a apaga do mês
And com a lista vazia ("Nenhum limite definido ainda.") o mês inteiro é zerado
- **Evidência:** ⚠️ Lacuna: sem teste do modal (o efeito no backend está em `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "salva vazio removendo orçamentos fora da lista")

### Scenario 5: Prévia de total contra a renda
Given renda mensal planejada de R$ 5.000
When a soma dos limites passa para R$ 6.000
Then o resumo mostra o total, a renda e a sobra planejada com percentual
And exibe "Atenção: seu orçamento está acima da sua renda mensal." com o estilo de aviso
And com total dentro da renda mostra "Ótimo! Seu orçamento está dentro da sua renda."
And sem renda configurada (renda = 0) mostra o aviso neutro "Configure sua renda mensal para comparar o orçamento com ela." (PRD-09)
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/budgetEditModal.test.jsx` › "aviso de renda (PRD-09)" (⚠️ caso acima da renda sem teste)

### Scenario 6: Erro ao salvar
Given uma categoria recém-adicionada mantida com limite R$ 0
When o usuário clica "Salvar Limites"
Then a API responde `400` "Limite deve ser maior que zero"
And o web mostra toast de erro com essa mensagem (ou "Erro ao salvar limites") e mantém o modal aberto
And durante o envio o botão mostra "Salvando..." e fica desabilitado, assim como "Cancelar"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 7: Layout responsivo e nomes longos
Given nomes de categoria ou valores que não cabem na largura disponível
When a tela é exibida em desktop ou mobile
Then o texto é truncado e ganha tooltip e foco por teclado (`tabIndex=0`) somente quando realmente cortado
And `budget.css` aplica os ajustes de layout via `@media`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado (verificação visual)

### Scenario 8: Limite base separado da sobra herdada e erro tratado (BUG-20)
Given uma categoria com limite armazenado R$ 600 e `valorRollover` R$ 100
When o modal de edição abre
Then o campo mostra a base R$ 500 e a dica "+ R$ 100,00 do mês anterior = R$ 600,00 no mês"
And ao salvar sem mudanças o payload envia `limiteValor: 600` (base + sobra)
And se `onSalvar` falhar o modal trata o erro, continua aberto e não deixa promise rejeitada
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/budgetEditModal.test.jsx`
