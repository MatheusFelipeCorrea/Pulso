# Spec BDD — Shell e roteamento público

## Feature: Página raiz pública com redirect de usuário autenticado

### Scenario 1: Visitante acessa a homepage
Given um visitante sem sessão (`sessionChecked = true`, `isAuthenticated = false`)
When ele acessa `/`
Then a `LandingPage` é exibida dentro de `div.landing-page`, sem `MainLayout`
And a página contém `PublicHeader`, um `<main>` com Hero, Highlights, Features, Audience, Benefits, Mobile e CTA (Testimonials retirado na PULSO-TASK-222), e o `LandingFooter`
- **Evidência:** `Codigo/Pulso/web/tests/unit/pages/landingPage.test.jsx` › "sessão verificada sem usuário mostra a landing" (⚠️ parcial: composição das seções coberta em `tests/unit/components/landing/landingContent.test.jsx`)

### Scenario 2: Acesso com âncora na URL
Given um visitante sem sessão
When ele acessa `/#funcionalidades`
Then, após 100 ms da montagem, a página rola suavemente (`behavior: 'smooth'`, `block: 'start'`) até o elemento `id="funcionalidades"`
And se o hash não corresponder a nenhum elemento, nada acontece (sem erro)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 3: Sessão ainda não verificada (PULSO-TASK-223 / PRD-16)
Given um usuário cuja última verificação terminou autenticada (marcador `pulso:session-hint` no `localStorage`, sem dados pessoais) e `sessionChecked = false` (bootstrap em andamento)
When ele acessa `/`
Then a landing não é renderizada; aparece só o indicador "Carregando..." (mesmo comportamento do `GuestRoute`, sem piscar)
And assim que `sessionChecked` passa a `true` com `isAuthenticated = true`, ocorre o redirect para `/dashboard`; com `isAuthenticated = false`, a landing aparece
And um visitante sem o marcador vê a landing imediatamente, sem depender do tempo de resposta do `GET /me`
And o marcador é gravado/removido a cada verificação concluída no store (`watchSessionHint`), inclusive no logout
- **Evidência:** `Codigo/Pulso/web/tests/unit/pages/landingPage.test.jsx`
- _Antes (corrigido):_ a landing era renderizada normalmente enquanto a sessão era verificada e só depois redirecionava (piscava para o usuário logado).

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
- **Evidência:** `Codigo/Pulso/web/tests/unit/pages/landingPage.test.jsx` › "sessão verificada e autenticada: redireciona para a área logada sem renderizar a landing"

### Scenario 6: Usuário autenticado acessa login ou cadastro
Given um usuário com `sessionChecked = true` e `isAuthenticated = true`
When ele acessa `/login` ou `/register`
Then o `GuestRoute` redireciona para `/dashboard`
And enquanto `sessionChecked = false`, o `GuestRoute` não renderiza nada (`null`)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado
