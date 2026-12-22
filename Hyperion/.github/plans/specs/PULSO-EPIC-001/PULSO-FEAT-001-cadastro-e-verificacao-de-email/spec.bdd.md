# Spec BDD — Cadastro e verificação de email

## Feature: Cadastro com email/senha e confirmação por link

### Scenario 1: Cadastro bem-sucedido
Given um visitante sem conta com o email "a@b.com"
And nome com 3+ caracteres, senha forte e confirmação igual
When envia `POST /api/auth/register`
Then a API responde `201` com `{ message: "Cadastro realizado! Verifique seu email.", email: "a@b.com" }` (email normalizado em minúsculas)
And o usuário é criado com `provedorAuth=EMAIL`, `verificado=false`, token de verificação com validade de 24h, `ConfiguracaoUsuario` e `Sequencia` iniciais
And as categorias padrão são semeadas e o email de verificação é enviado
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "registerUser" › "cadastra, envia email e retorna mensagem de sucesso"; `Codigo/Pulso/api/tests/unit/controllers/authController.test.js` › "register retorna 201 com resultado do service"

### Scenario 2: SMTP indisponível no cadastro
Given dados de cadastro válidos
And o envio do email de verificação falha
When envia `POST /api/auth/register`
Then a conta permanece criada (não é apagada)
And a resposta `201` traz `emailPendente: true` e a mensagem "Cadastro realizado! Não foi possível enviar o email agora — use \"Reenviar verificação\" em instantes."
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "registerUser" › "mantém usuário se envio de email falhar"

### Scenario 3: Senha fraca ou confirmação divergente
Given um visitante preenchendo o cadastro
When envia senha sem os requisitos de força ou `confirmarSenha` diferente de `senha`
Then a API responde `400` com "Senha deve ter no mínimo 8 caracteres, 1 maiúscula, 1 número e 1 caractere especial." ou "As senhas não conferem."
And nenhum usuário é criado
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "registerUser" › "rejeita senhas que não conferem" e "rejeita senha fraca"; `Codigo/Pulso/web/tests/unit/schemas/authSchemas.test.js` › "rejeita registro quando senhas não conferem"

### Scenario 4: Email já cadastrado
Given já existe um usuário com o email informado
When envia `POST /api/auth/register`
Then a API responde `409` "Este email já está cadastrado."
And em corrida concorrente, a violação Prisma P2002 no campo `email` também vira `409` com a mesma mensagem
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "registerUser" › "rejeita email duplicado" (⚠️ Lacuna: caminho P2002 → 409 sem teste automatizado)

### Scenario 5: Verificação com token válido
Given um usuário não verificado com token de verificação dentro das 24h
When acessa `GET /api/auth/verify-email/:token`
Then a API responde `200` com `{ message: "Email verificado com sucesso!", verified: true }`
And o usuário passa a `verificado=true` com `tokenVerificacaoEmail` e `tokenVerificacaoExpira` nulos
And a tela `/verify-email/:token` redireciona para `/login?verified=true`
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "verifyEmail" › "marca usuário como verificado" (⚠️ Lacuna: redirecionamento da tela web sem teste)

### Scenario 6: Token inválido, expirado ou já usado
Given um link de verificação
When o token não existe, está expirado, ou a conta já está verificada
Then a API responde `400` "Token de verificação inválido.", `400` "Token expirado. Solicite um novo email de verificação." ou `200` com `alreadyVerified: true`, respectivamente
And na tela web o erro exibe formulário de reenvio; `alreadyVerified` redireciona para `/login?verified=already`
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "verifyEmail" › "rejeita token inválido", "rejeita token expirado", "retorna alreadyVerified quando email já foi confirmado"

### Scenario 7: Reenvio de verificação
Given uma conta `provedorAuth=EMAIL` com `verificado=false`
When envia `POST /api/auth/resend-verification` com o email
Then um novo token de 24h é gravado e o email é reenviado
And a API responde `200` `{ message: "Email de verificação reenviado.", email }`
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "resendVerificationEmail" › "atualiza token e reenvia email"

### Scenario 8: Reenvio negado
Given um pedido de reenvio
When o email não existe, a conta já está verificada, a conta não é EMAIL, ou o SMTP falha
Then a API responde `404` "Email não encontrado.", `400` "Este email já foi verificado.", `400` "Esta conta não utiliza verificação por email." ou `503` "Não foi possível enviar o email de verificação. Tente novamente em instantes."
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "resendVerificationEmail" › "rejeita email inexistente", "rejeita conta já verificada", "rejeita conta sem provedor EMAIL" (⚠️ Lacuna: caso `503` sem teste)
