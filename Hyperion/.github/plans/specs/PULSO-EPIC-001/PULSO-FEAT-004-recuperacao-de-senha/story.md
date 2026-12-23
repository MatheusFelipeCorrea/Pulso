# Recuperação de senha

- **Card:** PULSO-FEAT-004 · **Épico:** PULSO-EPIC-001 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-004 · RN-136 · RN-141

## User Story
Como usuário com conta email/senha, quero redefinir minha senha por um link enviado ao meu email, para recuperar o acesso caso a esqueça.

## Critérios de Aceite (alto nível)
- [x] `POST /api/auth/forgot-password` gera token de 1h e envia email para conta EMAIL com senha; resposta sempre genérica com email mascarado.
- [x] Email inexistente ou conta Google-only recebem a mesma resposta, sem envio de email.
- [x] `GET /api/auth/reset-password/:token` retorna `{ valid: true, email }` para token válido.
- [x] `POST /api/auth/reset-password/:token` grava nova senha forte, limpa tokens de reset, revoga **todas** as sessões e limpa cookies.
- [x] Token expirado ou inexistente retorna `400` "Token inválido ou expirado."
- [x] Telas `/forgot-password`, `/forgot-password/email-sent`, `/reset-password/:token` e `/reset-password/success`.
- [ ] Email mascarado na validação do token (prometido na PULSO-TASK-008): a validação devolve o email completo.

## Fora de Escopo
- Troca de senha estando logado.
- Definir senha para contas criadas via Google.
