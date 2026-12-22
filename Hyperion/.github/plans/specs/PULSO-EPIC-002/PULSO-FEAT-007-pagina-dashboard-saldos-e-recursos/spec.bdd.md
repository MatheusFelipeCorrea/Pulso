# Spec BDD — Página dashboard, saldos e recursos

## Feature: Página principal com saldo total e saldos por recurso

### Scenario 1: Carregamento do dashboard
Given um usuário autenticado
When acessa `/dashboard`
Then os blocos exibem `SpinnerDots` ("Carregando saldos...")
And `dashboardService.obterDashboard({ mes: periodo }, { signal })` chama `GET /dashboard` com o mês atual
And o header mostra "Olá, {primeiro nome}! 👋" e "Aqui está o resumo das suas finanças deste mês."
- **Evidência:** ⚠️ Lacuna: sem teste automatizado (`DashboardPage` e `services/dashboardService.js` do web sem teste)

### Scenario 2: Saldo total com variação
Given o payload com `saldoTotal.valor` e `saldoTotal.variacao = { tipo: 'percentual', valor: 12.5 }`
When a seção de saldos renderiza
Then mostra "Saldo total disponível" com o valor formatado em BRL
And mostra o badge "12.5% vs. mês anterior" com ícone de alta (ou de queda se negativo)
And para `tipo` `igual`, `sem_base` ou `valor_novo` nenhum badge é exibido
- **Evidência:** ⚠️ Lacuna: sem teste automatizado (apenas `Codigo/Pulso/web/tests/unit/design-system/utils/formatCurrency.test.js` cobre a formatação)

### Scenario 3: Cards por recurso e sugestão de VR
Given `recursos[]` com DINHEIRO, VA, VR e VT, e VR com `sugestaoDiaria`
When a seção renderiza
Then há um `ResourceCard` por recurso com label "Dinheiro", "Vale-Alimentação", "Vale-Refeição", "Vale-Transporte"
And o card VR mostra "R$ X/dia"; os demais mostram "Disponível"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4: Trilho horizontal com navegação
Given uma tela estreita em que os cards não cabem
When o trilho tem overflow (> 4px)
Then aparecem os botões "Ver recursos anteriores" / "Ver próximos recursos", desabilitados nas extremidades
And o clique rola um card por vez
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 5: Troca de período e cancelamento
Given uma request em andamento
When o usuário troca o mês ou sai da página
Then o `AbortController` cancela a request anterior e nenhum toast de erro é exibido para ela
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Erro ao carregar
Given a API responde com erro
When o dashboard carrega
Then exibe toast com `response.data.message` ou "Erro ao carregar dashboard"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 7: Rota protegida e destino pós-login
Given um usuário não autenticado
When acessa `/dashboard`
Then `ProtectedRoute` impede o acesso
And após login/OAuth o usuário é levado para `DEFAULT_AUTHENTICATED_ROUTE` (`/dashboard`)
- **Evidência:** ⚠️ Lacuna: sem teste de componente; `Codigo/Pulso/web/e2e/groups.spec.js` apenas aceita `/dashboard` como um dos destinos pós-login
