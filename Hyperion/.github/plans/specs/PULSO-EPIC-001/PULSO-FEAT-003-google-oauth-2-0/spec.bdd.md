# Spec BDD — Google OAuth 2.0

## Feature: Login social com Google e troca segura de sessão

### Scenario 1: Nova conta via Google
Given um perfil Google com email que não existe no Pulso
When o callback do Passport executa `authenticateGoogle`
Then é criado um `Usuario` com `provedorAuth=GOOGLE`, `verificado=true`, `senhaHash=null`, `googleId` e avatar do perfil
And `ConfiguracaoUsuario`, `Sequencia` e categorias padrão são criadas
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "authenticateGoogle" › "cria novo usuário google quando email não existe"

### Scenario 2: Conta Google existente
Given um usuário já vinculado ao `googleId` do perfil
When o callback executa `authenticateGoogle`
Then o usuário existente é autenticado sem criar novo registro
And se ele ainda estiver `verificado=false`, passa a `verificado=true`
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "authenticateGoogle" › "retorna usuário existente por googleId" e "marca verificado quando googleId existe mas email pendente"

### Scenario 3: Callback de sucesso e exchange de sessão
Given a autenticação Google concluída
When a API redireciona para `{FRONTEND_URL}/auth/callback?exchange=<JWT type=oauth_exchange, jti, TTL 60s>`
And o SPA envia `POST /api/auth/oauth/exchange` com `{ exchange }`
Then a API marca o `jti` como consumido (uso único, gravando só o hash SHA-256 na tabela `codigos_uso_unico`), emite access e refresh tokens em cookies httpOnly e responde `200 { user }`
And o web chama `getMe`, faz `setUser` e navega para `/dashboard`
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "buildGoogleCallbackRedirect" › "monta URL de sucesso com token de exchange", "exchangeOAuthSession" › "permite trocar o código OAuth uma única vez e rejeita reuso com 401"; `Codigo/Pulso/web/tests/unit/services/authService.test.js` › "refresh, getMe, resendVerification e exchangeOAuth retornam dados esperados" (⚠️ Lacuna: `AuthCallback.jsx` sem teste)

### Scenario 4: Perfil Google sem email
Given um perfil Google sem email
When o callback executa `authenticateGoogle`
Then é lançado `400` "Não foi possível obter o email da conta Google."
And o usuário é redirecionado para a tela de erro do callback
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "authenticateGoogle" › "rejeita perfil sem email"

### Scenario 5: Email já cadastrado com senha
Given um usuário `provedorAuth=EMAIL` com o mesmo email do perfil Google
When o callback executa `authenticateGoogle`
Then é lançado `409` "Este email já está cadastrado com senha. Faça login com email e senha ou vincule sua conta depois."
And se o email pertencer a outro `googleId`, `409` "Conta Google não corresponde a este email."
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "authenticateGoogle" › "rejeita email já cadastrado com senha" (⚠️ Lacuna: caso de `googleId` divergente sem teste)

### Scenario 6: Erro ou cancelamento no Google
Given o Passport retorna erro ou nenhum usuário
When o callback `GET /api/auth/google/callback` é processado
Then a API redireciona para `/auth/callback?error=google_auth_failed&message=<mensagem>` (mensagem do `AppError` ou "Não foi possível entrar com Google. Tente novamente.")
And o web mostra "Não foi possível entrar" com o botão "Voltar ao Login"
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "buildGoogleCallbackRedirect" › "monta URL de erro com mensagem" (⚠️ Lacuna: tela de erro sem teste)

### Scenario 7: Exchange expirado, reutilizado ou inválido (segurança)
Given um `exchange` expirado (>60s), já utilizado anteriormente (em qualquer instância da API, inclusive antes de um restart), adulterado ou de outro tipo
When o SPA envia `POST /api/auth/oauth/exchange`
Then a API responde `401` "Sessão OAuth expirada. Tente entrar com Google novamente." (assinatura/expiração/reuso) ou `400` "Sessão OAuth inválida." (tipo errado ou ausente)
And o reuso é detectado pela PK de `codigos_uso_unico` (violação `P2002` = já usado), o que vale entre instâncias
And se o banco falhar por outro motivo, o login segue com o controle de uso único em memória da instância e um aviso no log
And o web mostra o toast "Não foi possível concluir o login. Tente novamente." e navega para `/login`
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "exchangeOAuthSession" › "permite trocar o código OAuth uma única vez e rejeita reuso com 401", "rejeita segunda tentativa concorrente com o mesmo código OAuth", "rejeita com 401 o código já trocado em outra instância (P2002 no banco) sem emitir sessão", "mantém o login funcionando com o banco de uso único fora do ar (fallback em memória)"; `Codigo/Pulso/api/tests/unit/services/codigoUsoUnicoService.test.js`
