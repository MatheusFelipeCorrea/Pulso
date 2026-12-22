# Spec BDD — QA — testes da homepage

## Feature: Suíte de regressão da homepage pública

> Os cenários abaixo descrevem o que a suíte prevista na PULSO-TASK-080 deveria garantir. Nenhum deles tem teste implementado.

### Scenario 1: Render das seções principais
Given a `LandingPage` renderizada com store `auth` em `sessionChecked = true` e `isAuthenticated = false`
When o teste consulta a página
Then encontra o título do hero e as seções `#funcionalidades`, `#para-quem`, `#diferenciais`, `#precos` e o rodapé `#roadmap`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 2: CTAs de cadastro e login
Given a `LandingPage` renderizada para visitante
When o teste busca os links de ação
Then "Começar Grátis" (hero e header) e "Criar Conta Grátis →" apontam para `/register`
And "Entrar" aponta para `/login`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 3: Badges dos módulos
Given a seção `#funcionalidades` renderizada
When o teste lê os 8 cards
Then Dashboard e Chatbot têm "Em breve", IA Insights tem "Beta" e os demais não têm badge
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4: Header fora da homepage
Given o `PublicHeader` renderizado em `/login` com `activeAuth="login"`
When o teste consulta a navegação
Then os itens são links para `/#<id>` e "Entrar" tem `aria-current="page"`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 5: Toggle de tema
Given o `PublicHeader` renderizado dentro do `ThemeProvider`
When o teste clica em "Modo escuro"
Then o botão fica com `aria-pressed="true"` e "Modo claro" com `aria-pressed="false"`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Redirect de usuário autenticado
Given a store `auth` com `sessionChecked = true` e `isAuthenticated = true`
When o teste renderiza a rota `/` (e também `/login` e `/register` via `GuestRoute`)
Then a rota final é `/dashboard` e o conteúdo da landing não é exibido
- **Evidência:** ⚠️ Lacuna: sem teste automatizado
