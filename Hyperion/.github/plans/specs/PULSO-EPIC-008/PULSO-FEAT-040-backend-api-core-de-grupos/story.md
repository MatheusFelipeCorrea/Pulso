# Backend — API core de grupos

- **Card:** PULSO-FEAT-040 · **Épico:** PULSO-EPIC-008 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-088–091 · RF-099–100 · RN-111–114

## User Story
Como usuário do Pulso, quero criar grupos, convidar pessoas por código `PULSO-XXXX` e gerenciar os membros, para organizar finanças em conjunto sem expor minhas finanças pessoais.

## Critérios de Aceite (alto nível)
- [x] `GET/POST /api/grupos` lista os grupos do usuário e cria um grupo (201), com o criador inserido como `ADMIN` na mesma transação (RN-112).
- [x] Código de convite gerado no formato `PULSO-XXXX`, sem caracteres ambíguos (sem `I`, `O`, `0`, `1`), único no banco (até 12 tentativas) (RN-111).
- [x] `GET /grupos/preview?codigo=` e `POST /grupos/entrar` normalizam o código (trim, maiúsculas, sem espaços) e compartilham rate limit de 20 req/min por usuário.
- [x] Entrar de novo num grupo do qual já é membro é idempotente (devolve o detalhe sem duplicar o vínculo).
- [x] `GET/PATCH/DELETE /grupos/:id`: detalhe só para membros; editar e excluir só para `ADMIN` (RN-114).
- [x] `POST /grupos/:id/sair`: bloqueia o único admin quando há outros membros (RN-113); se for o último membro, o grupo é excluído.
- [x] `POST /grupos/:id/codigo/renovar`, `DELETE/PATCH /grupos/:id/membros/:usuarioId`: só `ADMIN`; rebaixar o último admin é bloqueado.
- [x] `POST /grupos/:id/imagem`: multipart, campo `imagem`, JPG/PNG/WEBP até 2 MB, só `ADMIN`.
- [x] Exibição da imagem: `urlImagem` → capa da viagem vinculada → `null` (gradiente fica a cargo do front).

## Fora de Escopo
- Viagem, pretensões e modo de divisão (PULSO-FEAT-041), metas (PULSO-FEAT-042), chat e notificações (PULSO-FEAT-043).
- Telas web (PULSO-FEAT-044).
- Eventos em tempo real (`group:updated`) emitidos via Socket.IO — PULSO-EPIC-014.
