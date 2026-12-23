# Spec BDD — Proteção de rotas e infraestrutura de segurança

## Feature: Camada transversal de proteção da API e do SPA

### Scenario 1: Request autenticada com token válido
Given um access JWT válido com `type: "access"`, `sub`, `email` e `nome`
When a request chega a uma rota com `authMiddleware` (ex.: `GET /api/auth/me`) via cookie `pulso_access` ou header `Authorization: Bearer`
Then `req.user` recebe `{ id: sub, email, nome }` sem consulta ao banco
And a request segue para o controller
- **Evidência:** `Codigo/Pulso/api/tests/unit/middlewares/authMiddleware.test.js` › "injeta req.user quando token é válido"

### Scenario 2: Rota protegida sem token
Given uma request sem cookie de acesso e sem header Bearer
When chega a uma rota com `authMiddleware`
Then a API responde `401` "Token não fornecido ou inválido."
- **Evidência:** `Codigo/Pulso/api/tests/unit/middlewares/authMiddleware.test.js` › "rejeita quando header não existe"

### Scenario 3: Token expirado, malformado, sem subject ou de outro tipo
Given um JWT expirado, com assinatura inválida, sem `sub` ou com `type` diferente de `"access"` (ex.: `oauth_exchange`)
When chega a uma rota com `authMiddleware`
Then a API responde `401` "Token expirado." (expirado) ou "Token inválido." (malformado, sem `sub` ou de outro tipo)
- **Evidência:** `Codigo/Pulso/api/tests/unit/middlewares/authMiddleware.test.js` › "rejeita token expirado", "rejeita token malformado", "rejeita token sem subject", "rejeita token de outro tipo (ex.: oauth_exchange ou sem type)"

### Scenario 4: Rate limit por rota de auth
Given o mesmo IP já fez 5 requests em 1 minuto em uma rota sensível (ex.: `/login`)
When faz a 6ª request nessa rota
Then a API responde `429` com `{ status: "error", message: "Muitas tentativas. Aguarde um minuto e tente novamente." }`
And as demais rotas de auth (register, oauth/exchange, refresh, logout, forgot-password, reset-password, verify-email, resend-verification) mantêm contadores próprios
- **Evidência:** `Codigo/Pulso/api/tests/unit/middlewares/authRateLimit.test.js` › "cria limitadores independentes por rota sensível" e "configura 5 req/min com mensagem padronizada" (⚠️ Lacuna: o `429` em si não é exercitado; o teste só valida a configuração)

### Scenario 5: SPA — rota protegida sem sessão
Given `sessionChecked=true` e `isAuthenticated=false`
When o usuário acessa uma rota sob `ProtectedRoute`
Then é redirecionado para `/login` com `state.from` igual ao caminho original
And enquanto `sessionChecked=false`, nada é renderizado (aguarda `AuthBootstrap`)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: SPA — rota de visitante com sessão ativa
Given `sessionChecked=true` e `isAuthenticated=true`
When o usuário acessa `/login` ou `/register` (envolvidas por `GuestRoute`)
Then é redirecionado para `/dashboard`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 7: Limpeza diária de contas não verificadas
Given contas `provedorAuth=EMAIL`, `verificado=false` criadas há mais de 30 dias
When `GET /api/cron/daily` despacha o job `unverified-cleanup`
Then essas contas são removidas (`deleteMany`) e o total removido é registrado em log quando maior que zero
And contas Google ou verificadas não são afetadas
- **Evidência:** `Codigo/Pulso/api/tests/unit/jobs/unverifiedAccountCleanupJob.test.js` › "remove contas email não verificadas com mais de 30 dias" e "não loga quando nada foi removido"

### Scenario 8: Endpoint de cron sem segredo (segurança)
Given uma chamada a `GET /api/cron/daily`
When `CRON_SECRET` não está configurado, ou o header não é `Bearer <CRON_SECRET>`
Then a API responde `503` "CRON_SECRET não configurado" ou `401` "Não autorizado", sem executar os jobs
- **Evidência:** `Codigo/Pulso/api/tests/unit/middlewares/cronAuthMiddleware.test.js` › "retorna 503 quando segredo não está configurado" e "retorna 401 quando bearer token está incorreto"
