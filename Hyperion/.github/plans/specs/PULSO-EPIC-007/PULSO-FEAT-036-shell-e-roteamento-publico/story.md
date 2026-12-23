# Shell e roteamento público

- **Card:** PULSO-FEAT-036 · **Épico:** PULSO-EPIC-007 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-084, RF-085

## User Story
Como visitante não autenticado, quero acessar a homepage pública do Pulso em `/` e navegar até as telas de cadastro e login, para conhecer o produto antes de criar conta; e, como usuário já autenticado, quero ser levado direto ao app, sem passar pela landing.

## Critérios de Aceite (alto nível)
- [x] Rota `/` renderiza `LandingPage` fora do `MainLayout` (sem sidebar)
- [x] Se `sessionChecked && isAuthenticated`, `/` redireciona (`replace`) para `DEFAULT_AUTHENTICATED_ROUTE` (`/dashboard`)
- [x] Hash na URL (ex.: `/#funcionalidades`) faz scroll suave até a seção na montagem (após 100 ms)
- [x] `/login` e `/register` envolvidos por `GuestRoute`, com o mesmo redirect para usuário autenticado
- [x] Estrutura: `PublicHeader` + `<main>` com as seções + `LandingFooter`
- [x] Rotas `/termos` e `/privacidade` registradas em `App.jsx`
- [x] Qualquer rota desconhecida (`*`) redireciona para `/`

## Fora de Escopo
- Backend dedicado (a landing é 100% estática/SPA)
- Conteúdo das seções (PULSO-FEAT-037) e chrome/estilos (PULSO-FEAT-038)
- Testes automatizados (PULSO-FEAT-039)
