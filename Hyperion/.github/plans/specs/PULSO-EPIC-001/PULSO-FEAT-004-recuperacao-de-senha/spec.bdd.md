# Spec BDD — Recuperação de senha

## Feature: Redefinição de senha por link enviado por email

### Scenario 1: Solicitar recuperação para conta email/senha
Given um usuário `provedorAuth=EMAIL` com senha cadastrada
When envia `POST /api/auth/forgot-password` com seu email
Then um token de reset com validade de 1h é gravado e o email de recuperação é enviado
And a API responde `200` `{ message: "Email de recuperação enviado.", email: "t***@dominio" }`
And o web navega para `/forgot-password/email-sent?email=...`
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "requestPasswordReset" › "gera token e envia email para conta com senha"

### Scenario 2: Email inexistente ou conta Google-only (anti-enumeração)
Given um email sem conta, ou de conta sem senha / `provedorAuth` diferente de EMAIL
When envia `POST /api/auth/forgot-password`
Then a API responde `200` com a mesma mensagem genérica e email mascarado
And nenhum token é gerado e nenhum email é enviado
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "requestPasswordReset" › "não revela se email existe (usuário inexistente)" (⚠️ Lacuna: caso de conta Google-only sem teste)

### Scenario 3: Validar link de reset
Given um token de reset existente e dentro de 1h
When a tela `/reset-password/:token` chama `GET /api/auth/reset-password/:token`
Then a API responde `200` `{ valid: true, email: "m***@dominio" }` (email mascarado)
And o web exibe o formulário de nova senha com indicador de força
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "validateResetToken" › "retorna email mascarado quando o token é válido"; `Codigo/Pulso/web/tests/unit/services/authService.test.js` › "forgot/reset/verify usam endpoints corretos" (⚠️ Lacuna: tela sem teste)

### Scenario 4: Redefinir senha
Given um token de reset válido
When envia `POST /api/auth/reset-password/:token` com senha forte e confirmação igual
Then a senha é regravada com bcrypt, `tokenResetSenha` e `tokenResetExpira` ficam nulos
And todos os refresh tokens ativos do usuário são revogados e os cookies de sessão são limpos
And a API responde `200` "Senha alterada com sucesso." e o web navega para `/reset-password/success`
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "resetPassword" › "atualiza senha, limpa token e revoga sessões"; `Codigo/Pulso/api/tests/unit/controllers/authController.test.js` › "resetPassword limpa cookies após troca"

### Scenario 5: Token expirado ou inexistente
Given um token de reset com mais de 1h ou desconhecido
When valida (`GET`) ou redefine (`POST`) com ele
Then a API responde `400` "Token inválido ou expirado."
And a tela de reset exibe o estado de erro
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "resetPassword" › "rejeita token expirado"

### Scenario 6: Nova senha fraca ou divergente
Given um token de reset válido
When a senha não atende à regra de força ou a confirmação difere
Then a API responde `400` "Senha deve ter no mínimo 8 caracteres, 1 maiúscula, 1 número e 1 caractere especial." ou "As senhas não conferem."
And o web mantém o botão desabilitado até todas as regras passarem
- **Evidência:** `Codigo/Pulso/web/tests/unit/schemas/authSchemas.test.js` › "valida forgot/reset password" (⚠️ Lacuna: validação da API no reset sem teste)

### Scenario 7: Falha no envio do email de recuperação
Given uma conta EMAIL com senha
And o envio do email falha
When envia `POST /api/auth/forgot-password`
Then a API registra a falha no log e responde `200` com a mesma mensagem genérica e email mascarado (evitando enumeração de contas quando o SMTP falha)
- **Evidência:** `Codigo/Pulso/api/tests/unit/authService.test.js` › "requestPasswordReset" › "mantém resposta genérica e registra log quando o envio do email falha"
