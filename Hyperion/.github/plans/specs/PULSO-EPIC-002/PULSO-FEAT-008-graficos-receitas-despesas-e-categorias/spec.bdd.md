# Spec BDD — Gráficos receitas/despesas e categorias

## Feature: Visualizações de fluxo e categorias no dashboard

### Scenario 1: Gráfico de receitas vs. despesas
Given `receitasDespesas` com `receitasTotal`, `despesasTotal` e `serie[]` diária
When o card "Receitas x Despesas" renderiza
Then mostra os totais de Receitas e Despesas em BRL no header
And desenha duas áreas (receitas `#16A34A` / despesas `#DC2626` no tema claro) com eixo X por dia e tooltip "dd de MMMM" com valores em BRL
And os dias sem movimento entram com zero
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 2: Agrupamento semanal
Given um mês com mais de 14 dias na série completa
When o gráfico monta os pontos
Then agrupa os dias em blocos de 7 com rótulo "d/M – d/M"
And exibe a dica "Totais agrupados por semana"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 3: Tema claro/escuro
Given o tema `dark` ativo
When o gráfico renderiza
Then usa a paleta escura de `CHART_THEME` (receitas `#34D399`, despesas `#F87171`, grade `#3F3F46`)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4: Navegação de mês
Given o período atual selecionado
When o usuário clica em "Mês anterior" ou escolhe um mês no `MonthPicker`
Then `onChangePeriodo('YYYY-MM')` atualiza o `periodo` e o dashboard recarrega
And o botão "Próximo mês" fica desabilitado no mês atual e o picker não permite meses futuros (`disableFuture`)
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/transactionRecurrence.test.js` › "retorna período atual e converte para month picker" (⚠️ parcial: componente sem teste)

### Scenario 5: Donut de categorias
Given `gastosPorCategoria[]` com 7 categorias ordenadas por total
When o donut renderiza
Then mostra as 5 maiores com ícone, cor, valor e percentual, e o total no centro ("Gastos")
And agrupa as 2 restantes em "+2 categorias" com o percentual somado
And o subtítulo informa "Top 5 somam X% · +2 categorias Y%"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Estados vazios
Given um mês sem movimentação nem despesas categorizadas
When os gráficos renderizam
Then o gráfico de área mostra "Sem movimentação neste mês."
And o donut mostra "Sem dados" e "Nenhuma despesa categorizada no mês."
- **Evidência:** ⚠️ Lacuna: sem teste automatizado
