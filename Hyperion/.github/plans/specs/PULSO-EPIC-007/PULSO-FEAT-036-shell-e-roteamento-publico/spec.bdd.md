# Spec BDD — Shell e roteamento público

## Feature: Página raiz pública com redirect de usuário autenticado

### Scenario 1: Visitante acessa a homepage
Given um visitante sem sessão (`sessionChecked = true`, `isAuthenticated = false`)
When ele acessa `/`
Then a `LandingPage` é exibida dentro de `div.landing-page`, sem `MainLayout`
And a página contém `PublicHeader`, um `<main>` com Hero, Highlights, Features, Audience, Benefits, Mobile, Testimonials e CTA, e o `LandingFooter`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 2: Acesso com âncora na URL
Given um visitante sem sessão
When ele acessa `/#funcionalidades`
Then, após 100 ms da montagem, a página rola suavemente (`behavior: 'smooth'`, `block: 'start'`) até o elemento `id="funcionalidades"`
And se o hash não corresponder a nenhum elemento, nada acontece (sem erro)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 3: Sessão ainda não verificada
Given um usuário com sessão válida, mas `sessionChecked = false` (bootstrap de autenticação em andamento)
When ele acessa `/`
Then a landing é renderizada normalmente (não há tela vazia nem loading)
And assim que `sessionChecked` passa a `true` com `isAuthenticated = true`, ocorre o redirect para `/dashboard`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4: Rota desconhecida
Given qualquer usuário
When ele acessa uma rota não mapeada (ex.: `/qualquer-coisa`)
Then é redirecionado (`replace`) para `/`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 5: Usuário autenticado acessa a homepage
Given um usuário com `sessionChecked = true` e `isAuthenticated = true`
When ele acessa `/`
Then é redirecionado (`Navigate replace`) para `DEFAULT_AUTHENTICATED_ROUTE` (`/dashboard`)
And a landing não é exibida
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Usuário autenticado acessa login ou cadastro
Given um usuário com `sessionChecked = true` e `isAuthenticated = true`
When ele acessa `/login` ou `/register`
Then o `GuestRoute` redireciona para `/dashboard`
And enquanto `sessionChecked = false`, o `GuestRoute` não renderiza nada (`null`)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado
