# Spec BDD — QA — testes da homepage

## Feature: Suíte de regressão da homepage pública

> Os cenários abaixo descrevem o que a suíte prevista na PULSO-TASK-080 deveria garantir. A suíte foi escrita na PULSO-TASK-227 (TST-02), aproveitando os testes já criados nas PULSO-TASK-221 a 223; os cenários 1 e 3 foram alinhados ao conteúdo atual da homepage (PULSO-TASK-222).

### Scenario 1: Render das seções principais
Given a `LandingPage` renderizada com store `auth` em `sessionChecked = true` e `isAuthenticated = false`
When o teste consulta a página
Then encontra o título do hero, um card para cada módulo e as seções `#funcionalidades`, `#para-quem` e `#diferenciais` (as âncoras `#precos` e `#roadmap` saíram do menu na PULSO-TASK-222)
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/landing/landingContent.test.jsx` › "homepage — seções e CTAs (PULSO-TASK-227 / PULSO-FEAT-039)" › "renderiza o hero e um card para cada módulo"; "conteúdo da homepage (PULSO-TASK-222 / PRD-07)" › "âncoras do menu e do rodapé apontam para seções existentes da homepage"

### Scenario 2: CTAs de cadastro e login
Given a `LandingPage` renderizada para visitante
When o teste busca os links de ação
Then "Começar Grátis" (hero e header) e "Criar Conta Grátis →" apontam para `/register`
And "Entrar" aponta para `/login`
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/landing/landingContent.test.jsx` › "homepage — seções e CTAs (PULSO-TASK-227 / PULSO-FEAT-039)" › "todos os "Começar Grátis" e "Criar Conta Grátis →" levam ao cadastro; "Entrar" ao login"; `Codigo/Pulso/web/tests/unit/components/landing/publicHeader.test.jsx` › "na homepage "Entrar" leva ao login e "Começar Grátis" ao cadastro"

### Scenario 3: Badges dos módulos
Given a seção `#funcionalidades` renderizada
When o teste lê os cards
Then Chatbot, IA Insights e Gamificação têm "Em breve", Dashboard não tem selo e os demais não têm badge
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/landing/landingContent.test.jsx` › "selos alinhados ao que existe: Dashboard sem "Em breve"; Chatbot, IA Insights e Gamificação em breve" (PULSO-TASK-222)

### Scenario 4: Header fora da homepage
Given o `PublicHeader` renderizado em `/login` com `activeAuth="login"`
When o teste consulta a navegação
Then os itens são links para `/#<id>` e "Entrar" tem `aria-current="page"`
And em `/register` com `activeAuth="register"` o "Começar Grátis" fica desabilitado com `aria-current="page"`
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/landing/publicHeader.test.jsx` › "PublicHeader — navegação, CTAs e tema (PULSO-TASK-227 / PULSO-FEAT-039)" › "fora da homepage a navegação principal aponta para /#<id> e "Entrar" fica marcado", "no cadastro o "Começar Grátis" fica desabilitado como página atual"; "PublicHeader — menu mobile" › "fora da homepage os itens do menu são links para as âncoras"

### Scenario 5: Toggle de tema
Given o `PublicHeader` renderizado dentro do `ThemeProvider`
When o teste clica em "Modo escuro"
Then o botão fica com `aria-pressed="true"` e "Modo claro" com `aria-pressed="false"`
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/landing/publicHeader.test.jsx` › "alterna o tema entre claro e escuro"

### Scenario 6: Redirect de usuário autenticado
Given a store `auth` com `sessionChecked = true` e `isAuthenticated = true`
When o teste renderiza a rota `/` (e também `/login` e `/register` via `GuestRoute`)
Then a rota final é `/dashboard` e o conteúdo da landing não é exibido
- **Evidência:** `Codigo/Pulso/web/tests/unit/pages/landingPage.test.jsx` › "sessão verificada e autenticada: redireciona para a área logada sem renderizar a landing" (PULSO-TASK-223); `Codigo/Pulso/web/tests/unit/pages/landingPage.redirect.test.jsx` › "GuestRoute — redirect de usuário autenticado" (PULSO-TASK-227)
