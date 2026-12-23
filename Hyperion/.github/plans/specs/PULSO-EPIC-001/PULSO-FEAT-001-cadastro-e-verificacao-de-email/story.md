# Cadastro e verificação de email

- **Card:** PULSO-FEAT-001 · **Épico:** PULSO-EPIC-001 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-001 · RF-003 · RN-131 · RN-132 · RN-137

## User Story
Como visitante, quero criar uma conta com email e senha forte e confirmá-la pelo link enviado por email, para acessar o Pulso com segurança.

## Critérios de Aceite (alto nível)
- [x] `POST /api/auth/register` cria conta com `verificado=false`, senha em bcrypt (12 rounds), `ConfiguracaoUsuario` e `Sequencia` iniciais e categorias padrão; responde `201`.
- [x] Senha forte obrigatória (mín. 8, minúscula, maiúscula, número e especial `@$!%*?&#`) e confirmação igual; senão `400`.
- [x] Email duplicado retorna `409` "Este email já está cadastrado." (inclusive corrida P2002 → 409).
- [x] Falha de SMTP não apaga a conta: resposta traz `emailPendente: true` e orienta o reenvio.
- [x] `GET /api/auth/verify-email/:token` ativa a conta (token 24h) e limpa os tokens de verificação; token já usado em conta verificada retorna `alreadyVerified`.
- [x] `POST /api/auth/resend-verification` gera novo token e reenvia o email para conta EMAIL não verificada.
- [x] Telas `/register`, `/register/email-sent` e `/verify-email/:token` com indicador de força de senha e botão Google.
- [ ] Mensagem de `emailPendente` exibida na UI: o web ignora o campo e mostra a tela padrão de "email enviado".

## Fora de Escopo
- Login e sessão (PULSO-FEAT-002), Google OAuth (PULSO-FEAT-003).
- Limpeza de contas não verificadas após 30 dias (PULSO-FEAT-005).
