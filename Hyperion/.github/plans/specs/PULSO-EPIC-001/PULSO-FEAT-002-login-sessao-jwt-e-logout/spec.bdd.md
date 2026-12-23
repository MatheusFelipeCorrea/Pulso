# Spec BDD — Login, sessão JWT e logout

## Feature: Sessão autenticada com cookies httpOnly e refresh rotativo

### Scenario 1: Login bem-sucedido
Given um usuário com email verificado e senha correta
When envia `POST /api/auth/login` com `{ email, senha }`
Then a API responde `200` com `{ user }` (sem tokens no corpo)
And seta os cookies httpOnly `pulso_access` (15 min) e `pulso_refresh` com `path=/api`
And um `TokenRenovacao` é gravado com expiração de 7 dias
And o web faz `setUser`, mostra o toast "Bem-vindo de volta, {nome}!" e navega para `/dashboard`
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "loginUser" › "autentica usuário verificado e emite tokens"; `Codigo/Pulso/api/tests/unit/controllers/authController.test.js` › "login seta cookies e retorna usuário"

### Scenario 2: Lembrar-me e login por nome
Given um usuário verificado
When faz login informando o nome de usuário (sem "@") e `lembrarMe: true`
Then o usuário é encontrado por nome (case-insensitive)
And o refresh token expira em 30 dias
- **Evidência:** `Codigo/Pulso/api/tests/unit/tokenUtils.test.js` › "getRefreshTokenExpiry usa 30 dias com lembrarMe" (⚠️ Lacuna: login por nome sem teste)

### Scenario 3: Credenciais inválidas
Given um identificador inexistente, conta sem senha (Google) ou senha errada
When envia `POST /api/auth/login`
Then a API responde `401` "Email ou senha incorretos." (mensagem genérica)
And o web exibe o erro no campo de identificador
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "loginUser" › "rejeita credenciais inválidas"

### Scenario 4: Email não verificado
Given um usuário com `verificado=false` e senha correta
When envia `POST /api/auth/login`
Then a API responde `403` "Você precisa verificar seu email antes de fazer login. Verifique sua caixa de entrada."
And o web exibe "Reenviar email de verificação"
And se a senha informada estiver incorreta, a API responde `401` "Email ou senha incorretos." sem revelar o status de verificação
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "loginUser" › "bloqueia login de email não verificado quando a senha está correta", "rejeita com 401 antes de revelar email não verificado quando a senha está incorreta"

### Scenario 5: Refresh rotativo
Given um refresh token válido, não revogado e não expirado
When envia `POST /api/auth/refresh` (cookie ou `body.refreshToken`)
Then o token apresentado é revogado e um novo é emitido com a mesma expiração original
And novos cookies são setados e a resposta é `200 { ok: true }`
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "refreshAccessToken" › "emite novo access token e rotaciona o refresh token (single-use)"

### Scenario 6: Refresh inválido ou replay de refresh revogado (segurança)
Given um pedido de refresh
When não há refresh token, ele não existe, está expirado, ou já foi revogado
Then a API responde `401` "Sessão expirada. Faça login novamente."
And, no caso de token já revogado (replay), todos os refresh tokens ativos do usuário são revogados
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "refreshAccessToken" › "rejeita refresh token já revogado e revoga toda a sessão do usuário (proteção contra reuse)", "rejeita refresh token inexistente", "rejeita refresh token expirado"; `Codigo/Pulso/api/tests/unit/controllers/authController.test.js` › "refresh exige cookie/body de refresh token"

### Scenario 7: Logout
Given um usuário com ou sem cookie de refresh
When envia `POST /api/auth/logout`
Then o refresh (se houver) é revogado, os dois cookies são limpos
And a API responde `200` "Logout realizado com sucesso."
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "logoutUser" › "revoga refresh token e retorna mensagem"; `Codigo/Pulso/api/tests/unit/controllers/authController.test.js` › "logout limpa cookies mesmo sem refresh token"

### Scenario 8: Bootstrap de sessão e refresh transparente no web
Given o app carregando com cookies de sessão
When `AuthBootstrap` chama `GET /auth/me` e uma request protegida recebe `401`
Then o interceptor faz um único `POST /auth/refresh` (mutex) e repete a request
And não tenta refresh para `/auth/me` nem rotas de auth; se o refresh falhar fora das rotas públicas, redireciona para `/login`
- **Evidência:** `Codigo/Pulso/web/tests/unit/services/api.test.js` › "tenta refresh e repete request quando receber 401", "deduplica refresh concorrente com mutex", "não tenta refresh para GET /auth/me (bootstrap de sessão)", "não redireciona para login quando refresh falha em rota pública" (⚠️ Lacuna: componente `AuthBootstrap` sem teste)
