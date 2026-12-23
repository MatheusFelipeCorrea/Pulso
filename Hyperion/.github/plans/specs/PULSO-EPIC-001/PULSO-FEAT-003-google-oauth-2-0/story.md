# Google OAuth 2.0

- **Card:** PULSO-FEAT-003 · **Épico:** PULSO-EPIC-001 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-002 · RN-138 · RN-139

## User Story
Como visitante ou usuário, quero entrar com minha conta Google em um clique, para acessar o Pulso sem criar senha.

## Critérios de Aceite (alto nível)
- [x] Botão "Entrar com o Google" (login e cadastro) redireciona para `GET /api/auth/google` (Passport, scopes `profile` e `email`).
- [x] Email novo cria `Usuario` com `provedorAuth=GOOGLE`, `verificado=true`, configuração, sequência e categorias padrão.
- [x] `googleId` já cadastrado autentica o usuário existente (marcando `verificado=true` se necessário).
- [x] Email já cadastrado com senha (`provedorAuth=EMAIL`) é recusado com `409`, sem merge automático.
- [x] Callback redireciona para `/auth/callback?exchange=<JWT 60s>`; o SPA troca por cookies em `POST /api/auth/oauth/exchange`.
- [x] Exchange expirado retorna `401`; a UI avisa e volta para `/login`.
- [x] Falha ou cancelamento redireciona para `/auth/callback?error=google_auth_failed&message=...` com tela de recuperação.
- [ ] Redirect final para `/transactions`: o código usa `/dashboard`.

## Fora de Escopo
- Vincular uma conta Google a uma conta email/senha existente.
- Integração com Google Calendar (usa outro cliente OAuth).
