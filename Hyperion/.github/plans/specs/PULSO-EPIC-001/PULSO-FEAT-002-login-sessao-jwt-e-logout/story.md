# Login, sessão JWT e logout

- **Card:** PULSO-FEAT-002 · **Épico:** PULSO-EPIC-001 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-005 · RF-006 · RN-133 · RN-134 · RN-135 · RN-137

## User Story
Como usuário cadastrado, quero entrar com email (ou nome) e senha e manter minha sessão entre visitas sem expor tokens no navegador, para usar o Pulso com segurança.

## Critérios de Aceite (alto nível)
- [x] Login com email ou nome de usuário + senha; exige `verificado=true` (`403` caso contrário).
- [x] Access JWT de 15 min e refresh de 7 dias (30 dias com "Lembrar-me"), entregues em cookies httpOnly `pulso_access` / `pulso_refresh`; o corpo traz só `{ user }`.
- [x] `POST /api/auth/refresh` rotaciona o refresh (single-use) e responde `{ ok: true }`.
- [x] Reapresentar refresh já revogado revoga toda a sessão do usuário e retorna `401`.
- [x] `POST /api/auth/logout` revoga o refresh e limpa os cookies.
- [x] `AuthBootstrap` restaura a sessão via `GET /auth/me`; o interceptor deduplica o refresh e não entra em loop em rotas públicas.
- [ ] Redirect pós-login para `/transactions`: o código redireciona para `/dashboard`.

## Fora de Escopo
- Login social Google (PULSO-FEAT-003) e recuperação de senha (PULSO-FEAT-004).
- Middleware JWT e guardas de rota (PULSO-FEAT-005).
